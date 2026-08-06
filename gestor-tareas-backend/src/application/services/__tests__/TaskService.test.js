'use strict';

const TaskService = require('../TaskService');
const NotFoundError = require('../../../domain/errors/NotFoundError');

function makeRepo(overrides = {}) {
  return {
    findAll: jest.fn().mockResolvedValue([]),
    findById: jest.fn().mockResolvedValue(null),
    save: jest.fn().mockResolvedValue(undefined),
    update: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(false),
    ...overrides,
  };
}

/** Genera un objeto Task-like con toJSON ya incluido */
function makeTaskLike(overrides = {}) {
  const base = {
    id: 'uuid-1',
    title: 'Tarea de prueba',
    description: 'Descripción',
    status: 'pending',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };
  const merged = { ...base, ...overrides };
  return {
    ...merged,
    toJSON: () => merged,
    update: jest.fn().mockReturnThis(),
  };
}

describe('TaskService.getAllTasks', () => {
  it('devuelve la lista serializada de tareas', async () => {
    const task = makeTaskLike();
    const repo = makeRepo({ findAll: jest.fn().mockResolvedValue([task]) });
    const service = new TaskService(repo);

    const result = await service.getAllTasks();

    expect(repo.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([task.toJSON()]);
  });

  it('devuelve array vacío cuando no hay tareas', async () => {
    const service = new TaskService(makeRepo());

    const result = await service.getAllTasks();

    expect(result).toEqual([]);
  });
});

describe('TaskService.getTaskById', () => {
  it('devuelve la tarea serializada cuando existe', async () => {
    const task = makeTaskLike({ id: 'abc-123' });
    const repo = makeRepo({ findById: jest.fn().mockResolvedValue(task) });
    const service = new TaskService(repo);

    const result = await service.getTaskById('abc-123');

    expect(repo.findById).toHaveBeenCalledWith('abc-123');
    expect(result).toEqual(task.toJSON());
  });

  it('lanza NotFoundError cuando la tarea no existe', async () => {
    const repo = makeRepo({ findById: jest.fn().mockResolvedValue(null) });
    const service = new TaskService(repo);

    await expect(service.getTaskById('no-existe')).rejects.toThrow(NotFoundError);
    await expect(service.getTaskById('no-existe')).rejects.toThrow('"no-existe"');
  });
});

describe('TaskService.createTask', () => {
  it('crea, guarda y retorna la tarea serializada', async () => {
    const repo = makeRepo({ save: jest.fn().mockResolvedValue(undefined) });
    const service = new TaskService(repo);

    const payload = { title: 'Nueva tarea', description: '', status: 'pending' };
    const result = await service.createTask(payload);

    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ title: 'Nueva tarea', status: 'pending' });
    expect(result.id).toBeDefined();
  });

  it('lanza ValidationError si el payload es inválido (sin title)', async () => {
    const ValidationError = require('../../../domain/errors/ValidationError');
    const service = new TaskService(makeRepo());

    await expect(
      service.createTask({ description: '', status: 'pending' })
    ).rejects.toThrow(ValidationError);
  });
});

describe('TaskService.updateTask', () => {
  it('actualiza y retorna la tarea modificada', async () => {
    const task = makeTaskLike({ id: 'abc-123', title: 'Original' });
    // Simulamos que update() muta el título en la instancia y retorna this
    task.update = jest.fn().mockImplementation(function (p) {
      if (p.title !== undefined) task.title = p.title;
      // también actualiza el toJSON para reflejar el cambio
      const base = { id: 'abc-123', title: p.title ?? 'Original', description: '', status: 'pending', createdAt: '', updatedAt: '' };
      task.toJSON = () => base;
      return task;
    });

    const repo = makeRepo({
      findById: jest.fn().mockResolvedValue(task),
      update: jest.fn().mockResolvedValue(undefined),
    });
    const service = new TaskService(repo);

    const result = await service.updateTask('abc-123', { title: 'Modificada' });

    expect(task.update).toHaveBeenCalledWith({ title: 'Modificada' });
    expect(repo.update).toHaveBeenCalledWith(task);
    expect(result.title).toBe('Modificada');
  });

  it('lanza NotFoundError si la tarea no existe', async () => {
    const repo = makeRepo({ findById: jest.fn().mockResolvedValue(null) });
    const service = new TaskService(repo);

    await expect(
      service.updateTask('no-existe', { title: 'X' })
    ).rejects.toThrow(NotFoundError);
  });
});

describe('TaskService.deleteTask', () => {
  it('elimina la tarea y retorna mensaje de éxito', async () => {
    const repo = makeRepo({ delete: jest.fn().mockResolvedValue(true) });
    const service = new TaskService(repo);

    const result = await service.deleteTask('abc-123');

    expect(repo.delete).toHaveBeenCalledWith('abc-123');
    expect(result).toEqual({ message: 'Tarea eliminada correctamente.' });
  });

  it('lanza NotFoundError si la tarea no existe', async () => {
    const repo = makeRepo({ delete: jest.fn().mockResolvedValue(false) });
    const service = new TaskService(repo);

    await expect(service.deleteTask('no-existe')).rejects.toThrow(NotFoundError);
  });
});
