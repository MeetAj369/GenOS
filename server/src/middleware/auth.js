import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'genos_dev_super_secret_change_in_prod';

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, name: user.name },
    getSecret(),
    { expiresIn: '7d' }
  );
}

/**
 * Attaches req.user if a valid Bearer token is supplied; proceeds smoothly as guest otherwise.
 */
export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7);
    try {
      req.user = jwt.verify(token, getSecret());
    } catch {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, getSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}
