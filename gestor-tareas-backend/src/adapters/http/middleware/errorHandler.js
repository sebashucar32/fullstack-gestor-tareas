const ValidationError = require('../../../domain/errors/ValidationError');
const NotFoundError = require('../../../domain/errors/NotFoundError');

/**
 * Middleware centralizado de manejo de errores.
 * Convierte excepciones de dominio en respuestas HTTP apropiadas.
 */
function errorHandler(err, req, res, _next) {
  console.error(`[Error] ${err.message}`, err.stack);

  if (err instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({
      success: false,
      error: err.message,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'El cuerpo de la petición contiene JSON inválido.',
    });
  }

  return res.status(500).json({
    success: false,
    error: 'Error interno del servidor.',
  });
}

module.exports = errorHandler;
