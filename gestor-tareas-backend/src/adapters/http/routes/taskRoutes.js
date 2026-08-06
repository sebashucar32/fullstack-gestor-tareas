const express = require('express');
const { validateJsonBody } = require('../middleware/validateJsonBody');

function createTaskRoutes(taskController) {
  const router = express.Router();

  router.get('/', taskController.getAll);
  router.get('/:id', taskController.getById);
  router.post('/', validateJsonBody, taskController.create);
  router.put('/:id', validateJsonBody, taskController.update);
  router.delete('/:id', taskController.remove);

  return router;
}

module.exports = createTaskRoutes;
