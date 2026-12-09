export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Resource already exists' });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error',
  });
}
