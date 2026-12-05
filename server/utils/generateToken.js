import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT access token for an authenticated user.
 */
const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }
  const expiresIn = process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ id: userId, role }, secret, { expiresIn });
};

export default generateToken;
