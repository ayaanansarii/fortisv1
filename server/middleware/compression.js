import zlib from 'node:zlib';

const COMPRESSIBLE_TYPES = /^(?:text\/|application\/(?:javascript|json|xml|manifest\+json)|image\/svg\+xml)/i;

/**
 * Lightweight built-in HTTP compression middleware using Node's native zlib (gzip).
 * Compresses compressible text/JS/CSS/JSON/SVG/XML payloads when the client supports gzip.
 * Never buffers or logs sensitive payloads.
 */
export function compressionMiddleware(req, res, next) {
  if (req.method === 'HEAD' || req.headers['x-no-compression']) {
    next();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
  if (!/\bgzip\b/i.test(acceptEncoding)) {
    next();
    return;
  }

  const originalEnd = res.end.bind(res);
  const originalWrite = res.write.bind(res);
  const chunks = [];
  let decided = false;
  let compressing = false;

  function shouldCompress() {
    if (res.headersSent || res.getHeader('Content-Encoding')) {
      return false;
    }
    const contentType = String(res.getHeader('Content-Type') ?? '');
    return COMPRESSIBLE_TYPES.test(contentType);
  }

  res.write = function wrappedWrite(chunk, encoding, callback) {
    if (!decided) {
      decided = true;
      compressing = shouldCompress();
    }
    if (!compressing) {
      return originalWrite(chunk, encoding, callback);
    }
    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
    }
    if (typeof callback === 'function') callback();
    return true;
  };

  res.end = function wrappedEnd(chunk, encoding, callback) {
    if (!decided) {
      decided = true;
      compressing = shouldCompress();
    }

    if (!compressing) {
      return originalEnd(chunk, encoding, callback);
    }

    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
    }

    const raw = Buffer.concat(chunks);
    if (raw.length < 512) {
      return originalEnd(raw, undefined, callback);
    }

    const gzipped = zlib.gzipSync(raw, { level: zlib.constants.Z_BEST_SPEED });
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', String(gzipped.length));
    return originalEnd(gzipped, undefined, callback);
  };

  next();
}
