const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/tasksController');

// GET    /api/tasks?search=&status=
router.get('/', getTasks);

// POST   /api/tasks
router.post('/', createTask);

// PUT    /api/tasks/:id
router.put('/:id', updateTask);

// DELETE /api/tasks/:id
router.delete('/:id', deleteTask);

module.exports = router;
