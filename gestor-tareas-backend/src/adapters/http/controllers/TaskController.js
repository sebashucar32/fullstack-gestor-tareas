class TaskController {
  constructor(taskService) {
    this.taskService = taskService;
  }

  getAll = async (req, res, next) => {
    try {
      const tasks = await this.taskService.getAllTasks();
      res.status(200).json({
        success: true,
        data: tasks,
        count: tasks.length,
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const task = await this.taskService.getTaskById(req.params.id);
      res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const task = await this.taskService.createTask(req.body);
      res.status(201).json({
        success: true,
        data: task,
        message: 'Tarea creada correctamente.',
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      const task = await this.taskService.updateTask(req.params.id, req.body);
      res.status(200).json({
        success: true,
        data: task,
        message: 'Tarea actualizada correctamente.',
      });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req, res, next) => {
    try {
      const result = await this.taskService.deleteTask(req.params.id);
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = TaskController;
