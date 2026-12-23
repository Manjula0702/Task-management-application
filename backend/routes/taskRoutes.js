const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateCreateTask,
  validateUpdateTask,
  validateObjectIdParam,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// All task endpoints require authentication
router.use(protect);

// IMPORTANT: Register static route before parameterized /:id route
router.get('/dashboard/stats', getDashboardStats);

router
  .route('/')
  .post(validateCreateTask, createTask)
  .get(getTasks);

router
  .route('/:id')
  .get(validateObjectIdParam('id'), getTaskById)
  .put(validateObjectIdParam('id'), validateUpdateTask, updateTask)
  .delete(validateObjectIdParam('id'), deleteTask);

module.exports = router;
