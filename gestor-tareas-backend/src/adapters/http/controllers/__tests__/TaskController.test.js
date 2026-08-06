'use strict';

const TaskController = require('../TaskController');

/** Crea stubs de req, res y next para simular Express */
function makeMocks() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const req = { params: {}, body: {} };
  const next = jest.fn();
  return { req, res, next };
}

function makeService(overrides = {}) {
  return {
    getAllTasks: jest.fn().mockResolvedValue([]),
    getTaskById: jest.fn().mockResolvedValue(null),
    createTask: jest.fn().mockResolvedValue(null),
    updateTask: jest.fn().mockResolvedValue(null),
    deleteTask: jest.fn().mockResolvedValue(null),
    ...overrides,
  };
}

const SAMPLE_TASK = {
  id: 'uuid-1',
  title: 'Tarea',
  description: '',
  status: 'pending',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

// ─── getAll ──────────────────────────────────────────────────────────────────

describe('TaskController.getAll', () => {
  it('responde 200 con la lista de tareas', async () => {
    const { req, res, next } = makeMocks();
    const service = makeService({ getAllTasks: jest.fn().mockResolvedValue([SAMPLE_TASK]) });
    const controller = new TaskController(service);

    await controller.getAll(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: [SAMPLE_TASK], count: 1 })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('delega al siguiente middleware si el servicio lanza error', async () => {
    const { req, res, next } = makeMocks();
    const error = new Error('fallo');
    const service = makeService({ getAllTasks: jest.fn().mockRejectedValue(error) });
    const controller = new TaskController(service);

    await controller.getAll(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});

// ─── getById ─────────────────────────────────────────────────────────────────

describe('TaskController.getById', () => {
  it('responde 200 con la tarea encontrada', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'uuid-1';
    const service = makeService({ getTaskById: jest.fn().mockResolvedValue(SAMPLE_TASK) });
    const controller = new TaskController(service);

    await controller.getById(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: SAMPLE_TASK })
    );
  });

  it('delega NotFoundError al siguiente middleware', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'no-existe';
    const err = new Error('No encontrada');
    const service = makeService({ getTaskById: jest.fn().mockRejectedValue(err) });
    const controller = new TaskController(service);

    await controller.getById(req, res, next);

    expect(next).toHaveBeenCalledWith(err);
  });
});

// ─── create ──────────────────────────────────────────────────────────────────

describe('TaskController.create', () => {
  it('responde 201 con la tarea creada', async () => {
    const { req, res, next } = makeMocks();
    req.body = { title: 'Nueva', description: '', status: 'pending' };
    const service = makeService({ createTask: jest.fn().mockResolvedValue(SAMPLE_TASK) });
    const controller = new TaskController(service);

    await controller.create(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: SAMPLE_TASK })
    );
  });

  it('delega ValidationError al siguiente middleware', async () => {
    const { req, res, next } = makeMocks();
    req.body = {};
    const err = new Error('Validación fallida');
    const service = makeService({ createTask: jest.fn().mockRejectedValue(err) });
    const controller = new TaskController(service);

    await controller.create(req, res, next);

    expect(next).toHaveBeenCalledWith(err);
  });
});

// ─── update ──────────────────────────────────────────────────────────────────

describe('TaskController.update', () => {
  it('responde 200 con la tarea actualizada', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'uuid-1';
    req.body = { title: 'Actualizada' };
    const updated = { ...SAMPLE_TASK, title: 'Actualizada' };
    const service = makeService({ updateTask: jest.fn().mockResolvedValue(updated) });
    const controller = new TaskController(service);

    await controller.update(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: updated })
    );
  });

  it('delega error al siguiente middleware', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'no-existe';
    const err = new Error('No encontrada');
    const service = makeService({ updateTask: jest.fn().mockRejectedValue(err) });
    const controller = new TaskController(service);

    await controller.update(req, res, next);

    expect(next).toHaveBeenCalledWith(err);
  });
});

// ─── remove ──────────────────────────────────────────────────────────────────

describe('TaskController.remove', () => {
  it('responde 200 con mensaje de eliminación', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'uuid-1';
    const service = makeService({
      deleteTask: jest.fn().mockResolvedValue({ message: 'Tarea eliminada correctamente.' }),
    });
    const controller = new TaskController(service);

    await controller.remove(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, message: 'Tarea eliminada correctamente.' })
    );
  });

  it('delega NotFoundError al siguiente middleware', async () => {
    const { req, res, next } = makeMocks();
    req.params.id = 'no-existe';
    const err = new Error('No encontrada');
    const service = makeService({ deleteTask: jest.fn().mockRejectedValue(err) });
    const controller = new TaskController(service);

    await controller.remove(req, res, next);

    expect(next).toHaveBeenCalledWith(err);
  });
});
