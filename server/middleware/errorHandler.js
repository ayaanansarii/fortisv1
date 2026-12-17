/**
 * Safe error handler for Express.
 * Never logs request bodies and never exposes stack traces in production.
 *
 * @param {{ isProduction?: boolean }} [options]
 */
export function createErrorHandler(options = {}) {
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';

  return function errorHandler(err, _req, res, next) {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (err && err.type === 'entity.too.large') {
      res.status(413).json({
        error: 'Request payload exceeds the maximum allowed size.'
      });
      return;
    }

    if (err && err.type === 'entity.parse.failed') {
      res.status(400).json({
        error: 'Malformed JSON request body.'
      });
      return;
    }

    const statusCode =
      err && typeof err.status === 'number' && err.status >= 400 && err.status < 600
        ? err.status
        : 500;

    res.status(statusCode).json({
      error:
        statusCode === 500
          ? 'An unexpected server error occurred.'
          : isProduction
            ? 'Request could not be processed.'
            : err.message || 'Request could not be processed.'
    });
  };
}
