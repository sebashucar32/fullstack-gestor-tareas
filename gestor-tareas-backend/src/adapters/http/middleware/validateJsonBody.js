const express = require('express');

/**
 * Middleware para validar que el body de la petición sea un objeto JSON válido.
 */
function validateJsonBody(req, res, next) {
  if (req.method === 'GET' || req.method === 'DELETE') {
    return next();
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'El cuerpo de la petición debe ser un objeto JSON válido.',
    });
  }

  next();
}

module.exports = { validateJsonBody };
