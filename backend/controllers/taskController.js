const Task = require('../models/Task');
const { PRIORITIES, STATUSES } = require('../models/Task');
const { emitToUser } = require('../config/socket');
const {
  escapeRegex,
  getStartOfTodayUTC,
  computeDashboardStats,
  PRIORITY_WEIGHT,
} = require('../utils/taskHelpers');

const emitStatsUpdate = async (userId) => {
  try {
    const tasks = await Task.find({ userId });
    const stats = computeDashboardStats(tasks.map((t) => t.toJSON()));
    emitToUser(userId, 'stats:updated', stats);
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[Socket.IO] Failed to emit stats update:', err.message);
    }
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, priority, status, category } = req.body;

    const task = await Task.create({
      userId: req.user._id,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      dueDate: new Date(dueDate),
      priority: priority || 'Medium',
      status: status || 'Pending',
      category: category && category.trim() ? category.trim() : 'General',
    });

    const taskData = task.toJSON();
    emitToUser(req.user._id, 'task:created', taskData);
    await emitStatsUpdate(req.user._id);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task: taskData,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get all tasks for logged-in user with filtering, search & sorting
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, category, sort, overdue } = req.query;

    const filter = { userId: req.user._id };

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (category && category !== 'All' && typeof category === 'string') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    if (overdue === 'true') {
      filter.status = { $ne: 'Completed' };
      filter.dueDate = { $lt: getStartOfTodayUTC() };
    }

    if (search && typeof search === 'string' && search.trim()) {
      const escaped = escapeRegex(search.trim());
      filter.title = { $regex: escaped, $options: 'i' };
    }

    let sortOption = { dueDate: 1, createdAt: -1 };
    let sortByPriority = false;
    let priorityDirection = -1;

    switch (sort) {
      case 'dueDate_asc':
        sortOption = { dueDate: 1, createdAt: -1 };
        break;
      case 'dueDate_desc':
        sortOption = { dueDate: -1, createdAt: -1 };
        break;
      case 'createdAt_desc':
        sortOption = { createdAt: -1 };
        break;
      case 'createdAt_asc':
        sortOption = { createdAt: 1 };
        break;
      case 'priority_desc':
        sortByPriority = true;
        priorityDirection = -1;
        break;
      case 'priority_asc':
        sortByPriority = true;
        priorityDirection = 1;
        break;
      default:
        sortOption = { dueDate: 1, createdAt: -1 };
    }

    let tasks = await Task.find(filter).sort(sortOption);
    let taskList = tasks.map((t) => t.toJSON());

    if (sortByPriority) {
      taskList.sort((a, b) => {
        const diff = (PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]) * -priorityDirection;
        if (diff !== 0) return diff;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    }

    return res.status(200).json({
      success: true,
      count: taskList.length,
      tasks: taskList,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to access this task.',
      });
    }

    return res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to update this task.',
      });
    }

    const { title, description, dueDate, priority, status, category } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (category !== undefined) {
      task.category = category.trim() ? category.trim() : 'General';
    }

    await task.save();

    const taskData = task.toJSON();
    emitToUser(req.user._id, 'task:updated', taskData);
    await emitStatsUpdate(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task: taskData,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to delete this task.',
      });
    }

    await task.deleteOne();

    emitToUser(req.user._id, 'task:deleted', { id: req.params.id });
    await emitStatsUpdate(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      id: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get dashboard statistics for logged-in user
// @route   GET /api/tasks/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user._id });
    const stats = computeDashboardStats(tasks.map((t) => t.toJSON()));

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDashboardStats,
};
