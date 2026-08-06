const express = require('express');
const config = require('./config');
const FileTaskRepository = require('./infrastructure/persistence/FileTaskRepository');
const TaskService = require('./application/services/TaskService');
const TaskController = require('./adapters/http/controllers/TaskController');
const createTaskRoutes = require('./adapters/http/routes/taskRoutes');
const errorHandler = require('./adapters/http/middleware/errorHandler');

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'API de gestor de tareas funcionando correctamente.',
    timestamp: new Date().toISOString(),
  });
});

const taskRepository = new FileTaskRepository(config.storagePath);
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

app.use('/api/tasks', createTaskRoutes(taskController));

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada.',
  });
});

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Servidor ejecutándose en http://localhost:${config.port}`);
  console.log(`Endpoints disponibles en http://localhost:${config.port}/api/tasks`);
});

module.exports = app;
