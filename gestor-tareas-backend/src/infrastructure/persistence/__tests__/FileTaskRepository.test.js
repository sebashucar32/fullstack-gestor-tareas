'use strict';

const path = require('path');
const os = require('os');

// Mockeamos fs/promises antes de cargar el módulo bajo prueba
jest.mock('fs/promises');
const fs = require('fs/promises');

const FileTaskRepository = require('../FileTaskRepository');
const Task = require('../../../domain/models/Task');

const STORAGE_PATH = path.join(os.tmpdir(), 'test-tasks.json');

const SAMPLE_RAW = [
  {
    id: 'uuid-1',
    title: 'Tarea 1',
    description: '',
    status: 'pending',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

/** Serializa la lista para simular lo que devuelve fs.readFile */
const toFileContent = (list) => JSON.stringify(list, null, 2);

beforeEach(() => {
  jest.clearAllMocks();
  // _ensureStorageFile: mkdir ok, access ok (archivo existe)
  fs.mkdir.mockResolvedValue(undefined);
  fs.access.mockResolvedValue(undefined);
  fs.readFile.mockResolvedValue(toFileContent(SAMPLE_RAW));
  fs.writeFile.mockResolvedValue(undefined);
});

describe('FileTaskRepository.findAll', () => {
  it('lee el archivo y retorna instancias de Task', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.findAll();

    expect(fs.readFile).toHaveBeenCalledWith(STORAGE_PATH, 'utf-8');
    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(Task);
    expect(result[0].id).toBe('uuid-1');
  });

  it('retorna array vacío si el archivo contiene []', async () => {
    fs.readFile.mockResolvedValue('[]');
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.findAll();

    expect(result).toEqual([]);
  });
});

describe('FileTaskRepository.findById', () => {
  it('retorna la tarea cuando existe el id', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.findById('uuid-1');

    expect(result).toBeInstanceOf(Task);
    expect(result.id).toBe('uuid-1');
  });

  it('retorna null cuando el id no existe', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.findById('no-existe');

    expect(result).toBeNull();
  });
});

describe('FileTaskRepository.save', () => {
  it('añade la tarea al archivo y la retorna', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);
    const newTask = Task.fromJSON({
      id: 'uuid-2',
      title: 'Nueva',
      description: '',
      status: 'in_progress',
      createdAt: '2024-02-01T00:00:00.000Z',
      updatedAt: '2024-02-01T00:00:00.000Z',
    });

    const result = await repo.save(newTask);

    expect(fs.writeFile).toHaveBeenCalledTimes(1);
    // El contenido escrito debe incluir ambas tareas
    const written = JSON.parse(fs.writeFile.mock.calls[0][1]);
    expect(written).toHaveLength(2);
    expect(written[1].id).toBe('uuid-2');
    expect(result).toBe(newTask);
  });
});

describe('FileTaskRepository.update', () => {
  it('actualiza la tarea existente en el archivo', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);
    const updatedTask = Task.fromJSON({
      ...SAMPLE_RAW[0],
      title: 'Modificada',
      updatedAt: '2024-03-01T00:00:00.000Z',
    });

    const result = await repo.update(updatedTask);

    expect(result).toBe(updatedTask);
    const written = JSON.parse(fs.writeFile.mock.calls[0][1]);
    expect(written[0].title).toBe('Modificada');
  });

  it('retorna null si el id no existe', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);
    const ghost = Task.fromJSON({ ...SAMPLE_RAW[0], id: 'fantasma' });

    const result = await repo.update(ghost);

    expect(result).toBeNull();
    expect(fs.writeFile).not.toHaveBeenCalled();
  });
});

describe('FileTaskRepository.delete', () => {
  it('elimina la tarea y retorna true', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.delete('uuid-1');

    expect(result).toBe(true);
    const written = JSON.parse(fs.writeFile.mock.calls[0][1]);
    expect(written).toHaveLength(0);
  });

  it('retorna false si el id no existe', async () => {
    const repo = new FileTaskRepository(STORAGE_PATH);

    const result = await repo.delete('no-existe');

    expect(result).toBe(false);
    expect(fs.writeFile).not.toHaveBeenCalled();
  });
});
