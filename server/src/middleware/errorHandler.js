export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    const errors = err.errors.map((error) => ({
      ...error,
      field: error.path.join('.')
    }));

    return res.status(400).json({
      message: 'Validation failed',
      errors
    });
  }

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}
