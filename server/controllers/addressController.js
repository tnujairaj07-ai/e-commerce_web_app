import Address from '../models/Address.js';
import AppError from '../utils/AppError.js';
import { assertOwnershipOrAdmin, assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const validateAddressPayload = (body) => {
  const required = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode'];
  for (const field of required) {
    if (!body[field]?.trim()) {
      throw new AppError(`${field} is required.`, 400);
    }
  }
  return {
    fullName: body.fullName.trim(),
    phone: body.phone.trim(),
    street: body.street.trim(),
    city: body.city.trim(),
    state: body.state.trim(),
    postalCode: body.postalCode.trim(),
    country: body.country?.trim() || 'India',
    isDefault: Boolean(body.isDefault),
  };
};

/**
 * GET /api/addresses
 * Lists all saved addresses for the logged-in user.
 */
export const getMyAddresses = async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });
  return sendSuccess(res, 200, 'Addresses fetched', { addresses });
};

/**
 * POST /api/addresses
 * Creates a new delivery address for the logged-in user.
 */
export const createAddress = async (req, res) => {
  const payload = validateAddressPayload(req.body);
  const existingCount = await Address.countDocuments({ userId: req.user._id });

  if (existingCount === 0) {
    payload.isDefault = true;
  } else if (payload.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({ ...payload, userId: req.user._id });
  return sendSuccess(res, 201, 'Address added successfully', { address });
};

/**
 * PUT /api/addresses/:id
 * Updates a saved delivery address owned by the user.
 */
export const updateAddress = async (req, res) => {
  assertValidObjectId(req.params.id, 'address ID');
  const existing = await Address.findById(req.params.id);
  assertOwnershipOrAdmin(existing, req.user, 'Address');

  const payload = validateAddressPayload(req.body);
  if (payload.isDefault) {
    await Address.updateMany(
      { userId: existing.userId, _id: { $ne: existing._id } },
      { isDefault: false }
    );
  }

  const address = await Address.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, 'Address updated successfully', { address });
};

/**
 * PATCH /api/addresses/:id/default
 * Marks an address as the user's default delivery address.
 */
export const setDefaultAddress = async (req, res) => {
  assertValidObjectId(req.params.id, 'address ID');
  const existing = await Address.findById(req.params.id);
  assertOwnershipOrAdmin(existing, req.user, 'Address');

  await Address.updateMany({ userId: existing.userId }, { isDefault: false });
  existing.isDefault = true;
  await existing.save();

  return sendSuccess(res, 200, 'Default address updated', { address: existing });
};

/**
 * DELETE /api/addresses/:id
 * Deletes a user's delivery address and promotes another if it was default.
 */
export const deleteAddress = async (req, res) => {
  assertValidObjectId(req.params.id, 'address ID');
  const existing = await Address.findById(req.params.id);
  assertOwnershipOrAdmin(existing, req.user, 'Address');

  const wasDefault = existing.isDefault;
  await existing.deleteOne();

  if (wasDefault) {
    const nextAddress = await Address.findOne({ userId: existing.userId }).sort({ createdAt: -1 });
    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  return sendSuccess(res, 200, 'Address deleted successfully');
};
