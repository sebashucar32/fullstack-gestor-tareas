const { v4: uuidv4 } = require('uuid');
const ValidationError = require('../errors/ValidationError');

const VALID_STATUSES = ['pending', 'in_progress', 'done'];

const TITLE_MIN_LENGTH = 1;
const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 500;

class Task {
  constructor({ id, title, description = '', status, createdAt, updatedAt }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static get validStatuses() {
    return [...VALID_STATUSES];
  }

  static validateTitle(title, { required = true } = {}) {
    if (title === undefined || title === null || title === '') {
      if (required) {
        throw new ValidationError('El campo "title" es obligatorio.');
      }
      return;
    }

    if (typeof title !== 'string') {
      throw new ValidationError('El campo "title" debe ser una cadena de texto.');
    }

    const trimmed = title.trim();
    if (trimmed.length < TITLE_MIN_LENGTH) {
      throw new ValidationError(
        `El campo "title" debe tener entre ${TITLE_MIN_LENGTH} y ${TITLE_MAX_LENGTH} caracteres.`
      );
    }
    if (trimmed.length > TITLE_MAX_LENGTH) {
      throw new ValidationError(
        `El campo "title" no puede superar ${TITLE_MAX_LENGTH} caracteres.`
      );
    }
  }

  static validateDescription(description) {
    if (description === undefined || description === null || description === '') {
      return;
    }

    if (typeof description !== 'string') {
      throw new ValidationError('El campo "description" debe ser una cadena de texto.');
    }

    if (description.length > DESCRIPTION_MAX_LENGTH) {
      throw new ValidationError(
        `El campo "description" no puede superar ${DESCRIPTION_MAX_LENGTH} caracteres.`
      );
    }
  }

  static validateStatus(status, { required = true } = {}) {
    if (status === undefined || status === null || status === '') {
      if (required) {
        throw new ValidationError('El campo "status" es obligatorio.');
      }
      return;
    }

    if (!VALID_STATUSES.includes(status)) {
      throw new ValidationError(
        `El campo "status" debe ser uno de: ${VALID_STATUSES.join(', ')}.`
      );
    }
  }

  static validateCreatePayload(payload) {
    const allowedKeys = ['title', 'description', 'status'];
    const invalidKeys = Object.keys(payload).filter((key) => !allowedKeys.includes(key));

    if (invalidKeys.length > 0) {
      throw new ValidationError(
        `Campos no permitidos: ${invalidKeys.join(', ')}. Solo se permiten: ${allowedKeys.join(', ')}.`
      );
    }

    Task.validateTitle(payload.title, { required: true });
    Task.validateDescription(payload.description);
    Task.validateStatus(payload.status, { required: true });
  }

  static validateUpdatePayload(payload) {
    if (payload.title !== undefined) {
      Task.validateTitle(payload.title, { required: true });
    }
    if (payload.description !== undefined) {
      Task.validateDescription(payload.description);
    }
    if (payload.status !== undefined) {
      Task.validateStatus(payload.status, { required: true });
    }

    const allowedKeys = ['title', 'description', 'status'];
    const providedKeys = Object.keys(payload);
    const invalidKeys = providedKeys.filter((key) => !allowedKeys.includes(key));

    if (invalidKeys.length > 0) {
      throw new ValidationError(
        `Campos no permitidos: ${invalidKeys.join(', ')}. Solo se permiten: ${allowedKeys.join(', ')}.`
      );
    }

    if (providedKeys.length === 0) {
      throw new ValidationError('Debe proporcionar al menos un campo para actualizar.');
    }
  }

  static create(payload) {
    Task.validateCreatePayload(payload);

    const now = new Date().toISOString();

    return new Task({
      id: uuidv4(),
      title: payload.title.trim(),
      description: payload.description?.trim() || '',
      status: payload.status,
      createdAt: now,
      updatedAt: now,
    });
  }

  update(payload) {
    Task.validateUpdatePayload(payload);

    if (payload.title !== undefined) {
      this.title = payload.title.trim();
    }
    if (payload.description !== undefined) {
      this.description = payload.description.trim();
    }
    if (payload.status !== undefined) {
      this.status = payload.status;
    }

    this.updatedAt = new Date().toISOString();
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromJSON(data) {
    return new Task({
      id: data.id,
      title: data.title,
      description: data.description,
      status: data.status,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}

module.exports = Task;
