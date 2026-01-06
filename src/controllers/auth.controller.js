import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'dev_secret';
  return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  let user = await User.findOne({ email: normalizedEmail });

  // Mock-friendly behavior: first login creates user
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await User.create({ email: normalizedEmail, passwordHash });
  } else {
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401);
      throw new Error('Invalid credentials');
    }
  }

  const token = signToken(user._id.toString());
  res.json({
    success: true,
    token,
    user: { id: user._id, email: user.email }
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: { id: req.user._id, email: req.user.email } });
});
