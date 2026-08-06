'use strict';

const { validateJsonBody } = require('../validateJsonBody');

function makeMocks({ method = 'POST', body = {} } = {}) {
  const req = { method, body };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return { req, res, next };
}

describe('validateJsonBody middleware', () => {
  it('llama a next() sin validar en peticiones GET', () => {
    const { req, res, next } = makeMocks({ method: 'GET', body: null });

    validateJsonBody(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('llama a next() sin validar en peticiones DELETE', () => {
    const { req, res, next } = makeMocks({ method: 'DELETE', body: null });

    validateJsonBody(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('llama a next() cuando el body es un objeto JSON válido', () => {
    const { req, res, next } = makeMocks({
      method: 'POST',
      body: { title: 'Tarea', status: 'pending' },
    });

    validateJsonBody(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('responde 400 cuando el body es null', () => {
    const { req, res, next } = makeMocks({ method: 'POST', body: null });

    validateJsonBody(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'El cuerpo de la petición debe ser un objeto JSON válido.',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('responde 400 cuando el body es un array', () => {
    const { req, res, next } = makeMocks({ method: 'POST', body: [1, 2, 3] });

    validateJsonBody(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it('responde 400 cuando el body es una cadena de texto', () => {
    const { req, res, next } = makeMocks({ method: 'PUT', body: 'texto plano' });

    validateJsonBody(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });
});
