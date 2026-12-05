import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import generateToken from '../utils/generateToken.js';
import { sendSuccess } from '../utils/apiHelpers.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Registers a new customer account and returns a JWT token.
 */
export const register = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
    phone: phone?.trim() || '',
  });

  const token = generateToken(user._id, user.role);
  return sendSuccess(res, 201, 'Registration successful', {
    token,
    user: sanitizeUser(user),
  });
};

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a JWT token.
 */
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user._id, user.role);
  return sendSuccess(res, 200, 'Login successful', {
    token,
    user: sanitizeUser(user),
  });
};

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement.
 */
export const logout = async (req, res) => {
  return sendSuccess(res, 200, 'Logged out successfully');
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
export const getMe = async (req, res) => {
  return sendSuccess(res, 200, 'Profile fetched', { user: sanitizeUser(req.user) });
};

/**
 * PATCH /api/users/profile
 * Updates the authenticated user's name, phone, or avatar.
 */
export const updateProfile = async (req, res) => {
  const { name, phone, avatar } = req.body;
  const updates = {};

  if (name !== undefined) {
    if (!name.trim() || name.trim().length < 2) {
      throw new AppError('Name must be at least 2 characters.', 400);
    }
    updates.name = name.trim();
  }
  if (phone !== undefined) updates.phone = String(phone).trim();
  if (avatar !== undefined) updates.avatar = String(avatar).trim();

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, 'Profile updated successfully', {
    user: sanitizeUser(updatedUser),
  });
};

/**
 * PATCH /api/users/change-password
 * Verifies current password and saves a new hashed password.
 */
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required.', 400);
  }
  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters long.', 400);
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  await user.save();

  return sendSuccess(res, 200, 'Password updated successfully');
};
