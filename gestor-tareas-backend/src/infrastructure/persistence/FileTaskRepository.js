const fs = require('fs/promises');
const path = require('path');
const TaskRepository = require('../../domain/ports/TaskRepository');
const Task = require('../../domain/models/Task');

/**
 * Adaptador de persistencia basado en archivo JSON.
 * Simula el concepto de localStorage en un entorno Node.js,
 * persistiendo los datos en disco para que sobrevivan reinicios del servidor.
 */
class FileTaskRepository extends TaskRepository {
  constructor(storagePath) {
    super();
    this.storagePath = storagePath;
  }

  async _ensureStorageFile() {
    const dir = path.dirname(this.storagePath);
    await fs.mkdir(dir, { recursive: true });

    try {
      await fs.access(this.storagePath);
    } catch {
      await fs.writeFile(this.storagePath, JSON.stringify([], null, 2), 'utf-8');
    }
  }

  async _readTasks() {
    await this._ensureStorageFile();
    const content = await fs.readFile(this.storagePath, 'utf-8');
    const data = JSON.parse(content);
    return Array.isArray(data) ? data.map(Task.fromJSON) : [];
  }

  async _writeTasks(tasks) {
    await this._ensureStorageFile();
    const serialized = tasks.map((task) => task.toJSON());
    await fs.writeFile(this.storagePath, JSON.stringify(serialized, null, 2), 'utf-8');
  }

  async findAll() {
    return this._readTasks();
  }

  async findById(id) {
    const tasks = await this._readTasks();
    return tasks.find((task) => task.id === id) || null;
  }

  async save(task) {
    const tasks = await this._readTasks();
    tasks.push(task);
    await this._writeTasks(tasks);
    return task;
  }

  async update(task) {
    const tasks = await this._readTasks();
    const index = tasks.findIndex((t) => t.id === task.id);

    if (index === -1) {
      return null;
    }

    tasks[index] = task;
    await this._writeTasks(tasks);
    return task;
  }

  async delete(id) {
    const tasks = await this._readTasks();
    const index = tasks.findIndex((task) => task.id === id);

    if (index === -1) {
      return false;
    }

    tasks.splice(index, 1);
    await this._writeTasks(tasks);
    return true;
  }
}

module.exports = FileTaskRepository;
