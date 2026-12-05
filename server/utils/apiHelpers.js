import mongoose from 'mongoose';
import AppError from './AppError.js';

/**
 * Sends a standardized JSON success response.
 */
export const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  const payload = { success: true, message };
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
};

/**
 * Validates a MongoDB ObjectId and throws a 400 AppError if invalid.
 */
export const assertValidObjectId = (id, label = 'Resource ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

/**
 * Ensures a document exists and optionally belongs to the requesting user (or admin).
 */
export const assertOwnershipOrAdmin = (doc, user, resourceName = 'Record') => {
  if (!doc) {
    throw new AppError(`${resourceName} not found`, 404);
  }
  const ownerId = doc.userId?._id ? doc.userId._id.toString() : doc.userId?.toString();
  if (user.role !== 'admin' && ownerId !== user._id.toString()) {
    throw new AppError(`Not authorized to access this ${resourceName.toLowerCase()}`, 403);
  }
};
