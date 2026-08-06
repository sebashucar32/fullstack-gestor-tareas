'use strict';

const errorHandler = require('../errorHandler');
const ValidationError = require('../../../../domain/errors/ValidationError');
const NotFoundError = require('../../../../domain/errors/NotFoundError');

function makeMocks() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const req = {};
  const next = jest.fn();
  return { req, res, next };
}

describe('errorHandler middleware', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('responde 400 para ValidationError', () => {
    const { req, res, next } = makeMocks();
    const err = new ValidationError('El campo "title" es obligatorio.');

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'El campo "title" es obligatorio.',
    });
  });

  it('responde 404 para NotFoundError', () => {
    const { req, res, next } = makeMocks();
    const err = new NotFoundError('Tarea con id "x" no encontrada.');

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Tarea con id "x" no encontrada.',
    });
  });

  it('responde 400 para errores de JSON malformado (entity.parse.failed)', () => {
    const { req, res, next } = makeMocks();
    const err = new Error('invalid json');
    err.type = 'entity.parse.failed';

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'El cuerpo de la petición contiene JSON inválido.',
    });
  });

  it('responde 500 para errores genéricos no controlados', () => {
    const { req, res, next } = makeMocks();
    const err = new Error('algo inesperado');

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Error interno del servidor.',
    });
  });
});
