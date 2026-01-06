import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import { User } from '../models/User.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    res.status(401);
    throw new Error('Unauthorized');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Invalid token');
  }

  const user = await User.findById(payload.sub).select('-passwordHash');
  if (!user) {
    res.status(401);
    throw new Error('User not found');
  }

  req.user = user;
  next();
});
