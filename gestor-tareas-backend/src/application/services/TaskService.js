const Task = require('../../domain/models/Task');
const NotFoundError = require('../../domain/errors/NotFoundError');

/**
 * Caso de uso / servicio de aplicación para operaciones CRUD sobre tareas.
 * Depende del puerto TaskRepository (inyección de dependencias).
 */
class TaskService {
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  async getAllTasks() {
    const tasks = await this.taskRepository.findAll();
    return tasks.map((task) => task.toJSON());
  }

  async getTaskById(id) {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new NotFoundError(`Tarea con id "${id}" no encontrada.`);
    }
    return task.toJSON();
  }

  async createTask(payload) {
    const task = Task.create(payload);
    await this.taskRepository.save(task);
    return task.toJSON();
  }

  async updateTask(id, payload) {
    const existingTask = await this.taskRepository.findById(id);
    if (!existingTask) {
      throw new NotFoundError(`Tarea con id "${id}" no encontrada.`);
    }

    existingTask.update(payload);
    await this.taskRepository.update(existingTask);
    return existingTask.toJSON();
  }

  async deleteTask(id) {
    const deleted = await this.taskRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Tarea con id "${id}" no encontrada.`);
    }
    return { message: 'Tarea eliminada correctamente.' };
  }
}

module.exports = TaskService;
