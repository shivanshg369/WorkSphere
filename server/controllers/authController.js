const crypto = require('crypto');
const User = require('../models/User');
const Employee = require('../models/Employee');
const ApiResponse = require('../utils/apiResponse');
const { sendPasswordResetEmail } = require('../services/emailService');

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return ApiResponse.error(res, 'Please provide email and password', 400);
    }

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return ApiResponse.error(res, 'Invalid email or password', 401);
    }

    if (!user.isActive) {
      return ApiResponse.error(
        res,
        'Your account has been deactivated. Contact an administrator.',
        401
      );
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return ApiResponse.error(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = user.generateAuthToken();

    // Get employee data if exists
    let employee = null;
    if (user.employee) {
      employee = await Employee.findById(user.employee)
        .populate('department', 'name');
    }

    ApiResponse.success(res, {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        employee,
      },
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Register new user (Admin only — creates user + employee)
 * @route   POST /api/v1/auth/register
 * @access  Private (Super Admin, HR)
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, 'User with this email already exists', 409);
    }

    // HR cannot create superadmin users
    if (req.user.role === 'hr' && role === 'superadmin') {
      return ApiResponse.forbidden(res, 'HR cannot create Super Admin accounts');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'employee',
    });

    ApiResponse.created(res, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    }, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged-in user
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    let employee = null;
    if (user.employee) {
      employee = await Employee.findById(user.employee)
        .populate('department', 'name');
    }

    ApiResponse.success(res, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        employee,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Forgot password — send reset email
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal whether user exists
      return ApiResponse.success(
        res,
        null,
        'If an account with that email exists, a reset link has been sent.'
      );
    }

    const resetToken = user.generateResetToken();
    await user.save({ validateBeforeSave: false });

    try {
      await sendPasswordResetEmail(user.email, resetToken, user.name);

      ApiResponse.success(
        res,
        null,
        'If an account with that email exists, a reset link has been sent.'
      );
    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      return ApiResponse.error(res, 'Email could not be sent. Please try again.', 500);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using token
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    const { token } = req.params;

    // Hash the token from URL to match stored hash
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return ApiResponse.error(res, 'Invalid or expired reset token', 400);
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    ApiResponse.success(res, null, 'Password reset successful. You can now log in.');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password (logged-in user)
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ApiResponse.error(res, 'Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    // Generate new token after password change
    const token = user.generateAuthToken();

    ApiResponse.success(res, { token }, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  register,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
