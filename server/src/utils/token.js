import jwt from 'jsonwebtoken';

export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'cr_connect_secret_fallback_key', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};
