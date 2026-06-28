const User = require('../models/User');
const Employee = require('../models/Employee');
const cloudinary = require('../config/cloudinary');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Get all users
 * @route   GET /api/v1/users
 * @access  Private (Super Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    ApiResponse.paginated(res, users, {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/v1/users/:id
 * @access  Private (Super Admin)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return ApiResponse.notFound(res, 'User');
    }

    ApiResponse.success(res, user);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({
        email,
        _id: { $ne: req.user._id },
      });
      if (existingUser) {
        return ApiResponse.error(res, 'Email is already in use', 409);
      }
      updateData.email = email;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    ApiResponse.success(res, user, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload user avatar
 * @route   PUT /api/v1/users/avatar
 * @access  Private
 */
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return ApiResponse.error(res, 'Please upload an image', 400);
    }

    const user = await User.findById(req.user._id);

    // Delete old avatar from Cloudinary if exists
    if (user.avatar && user.avatar.public_id) {
      await cloudinary.uploader.destroy(user.avatar.public_id);
    }

    // Upload new avatar to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'worksphere/avatars',
          width: 300,
          height: 300,
          crop: 'fill',
          gravity: 'face',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(req.file.buffer);
    });

    user.avatar = {
      public_id: result.public_id,
      url: result.secure_url,
    };
    await user.save();

    ApiResponse.success(
      res,
      { avatar: user.avatar },
      'Avatar uploaded successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/v1/users/:id
 * @access  Private (Super Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return ApiResponse.notFound(res, 'User');
    }

    // Prevent deleting self
    if (user._id.toString() === req.user._id.toString()) {
      return ApiResponse.error(res, 'You cannot delete your own account', 400);
    }

    // Prevent HR from deleting Super Admin
    if (req.user.role === 'hr' && user.role === 'superadmin') {
      return ApiResponse.forbidden(res, 'HR cannot delete Super Admin accounts');
    }

    // Delete avatar from Cloudinary
    if (user.avatar && user.avatar.public_id) {
      await cloudinary.uploader.destroy(user.avatar.public_id);
    }

    // Delete associated employee record
    if (user.employee) {
      await Employee.findByIdAndDelete(user.employee);
    }

    await User.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset user password (by admin)
 * @route   PUT /api/v1/users/:id/reset-password
 * @access  Private (Super Admin)
 */
const adminResetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return ApiResponse.notFound(res, 'User');
    }

    user.password = newPassword;
    await user.save();

    ApiResponse.success(res, null, 'Password reset successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/v1/users/:id/toggle-status
 * @access  Private (Super Admin)
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return ApiResponse.notFound(res, 'User');
    }

    if (user._id.toString() === req.user._id.toString()) {
      return ApiResponse.error(res, 'You cannot deactivate your own account', 400);
    }

    user.isActive = !user.isActive;
    await user.save();

    ApiResponse.success(
      res,
      { isActive: user.isActive },
      `User ${user.isActive ? 'activated' : 'deactivated'} successfully`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateProfile,
  uploadAvatar,
  deleteUser,
  adminResetPassword,
  toggleUserStatus,
};
