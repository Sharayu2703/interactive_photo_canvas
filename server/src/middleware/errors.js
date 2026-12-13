export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err.message);
  const message = err.expose ? err.message : status >= 500 ? 'Internal server error' : err.message;
  res.status(status).json({ success: false, message });
}
