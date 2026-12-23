const mongoose = require('mongoose');
const { PRIORITIES, STATUSES } = require('../models/Task');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sendValidationError = (res, errors) => {
  const firstMessage = Object.values(errors)[0] || 'Validation failed.';
  return res.status(400).json({
    success: false,
    message: firstMessage,
    errors,
  });
};

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (name.trim().length > 80) {
    errors.name = 'Name cannot exceed 80 characters.';
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  return next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  return next();
};

const validateCreateTask = (req, res, next) => {
  const { title, description, dueDate, priority, status, category } = req.body || {};
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    errors.title = 'Task title must be at least 2 characters long.';
  } else if (title.trim().length > 140) {
    errors.title = 'Task title cannot exceed 140 characters.';
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.description = 'Description must be text.';
  } else if (typeof description === 'string' && description.trim().length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  if (!dueDate) {
    errors.dueDate = 'Due date is required.';
  } else {
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Please provide a valid due date.';
    }
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}.`;
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
  }

  if (category !== undefined && (typeof category !== 'string' || category.trim().length > 60)) {
    errors.category = 'Category must be text up to 60 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  return next();
};

const validateUpdateTask = (req, res, next) => {
  const { title, description, dueDate, priority, status, category } = req.body || {};
  const errors = {};

  const updatableKeys = ['title', 'description', 'dueDate', 'priority', 'status', 'category'];
  const hasAnyField = updatableKeys.some((key) => req.body?.[key] !== undefined);
  if (!hasAnyField) {
    return res.status(400).json({
      success: false,
      message: 'Please provide at least one field to update.',
    });
  }

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 2) {
      errors.title = 'Task title must be at least 2 characters long.';
    } else if (title.trim().length > 140) {
      errors.title = 'Task title cannot exceed 140 characters.';
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.description = 'Description must be text.';
    } else if (description.trim().length > 2000) {
      errors.description = 'Description cannot exceed 2000 characters.';
    }
  }

  if (dueDate !== undefined) {
    const parsed = new Date(dueDate);
    if (!dueDate || Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Please provide a valid due date.';
    }
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}.`;
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
  }

  if (category !== undefined && (typeof category !== 'string' || category.trim().length > 60)) {
    errors.category = 'Category must be text up to 60 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  return next();
};

const validateObjectIdParam = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${paramName} format.`,
    });
  }
  return next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateCreateTask,
  validateUpdateTask,
  validateObjectIdParam,
};
