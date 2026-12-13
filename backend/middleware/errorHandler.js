export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000) Object.assign(err, { status: 409, message: 'Record already exists.' });
  if (['ValidationError', 'CastError', 'MulterError'].includes(err.name)) err.status = 400;
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Server error occurred. Please try again later.' : err.message,
  });
}
