class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message = 'Validation failed', details) {
    super(message, { statusCode: 400, code: 'VALIDATION_ERROR', details });
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, { statusCode: 401, code: 'UNAUTHORIZED' });
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, { statusCode: 403, code: 'FORBIDDEN' });
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflict', details) {
    super(message, { statusCode: 409, code: 'CONFLICT', details });
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, { statusCode: 404, code: 'NOT_FOUND' });
  }
}

function toSafeErrorResponse(error, correlationId) {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  return {
    statusCode,
    body: {
      error: {
        code: error instanceof AppError ? error.code : 'INTERNAL_ERROR',
        message: statusCode >= 500 ? 'Internal server error' : error.message,
        correlationId,
        ...(error instanceof AppError && error.details ? { details: error.details } : {}),
      },
    },
  };
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  NotFoundError,
  toSafeErrorResponse,
};
