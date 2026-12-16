// Tiny in-memory rate limiter (enough for a demo). Use a real one (express-rate-limit/redis) in production.
const hits = new Map();

module.exports = (bucket, max, windowMs) => (req, res, next) => {
  const key = `${bucket}:${req.ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    return res.status(429).json({ message: 'Too many attempts. Please try again after some time.' });
  }
  recent.push(now);
  hits.set(key, recent);
  next();
};
