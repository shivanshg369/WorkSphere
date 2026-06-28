const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateProfile,
  uploadAvatar,
  deleteUser,
  adminResetPassword,
  toggleUserStatus,
} = require('../controllers/userController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(protect);

// User profile routes
router.put(
  '/profile',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please enter a valid email'),
  ],
  validate,
  updateProfile
);

router.put('/avatar', upload.single('avatar'), uploadAvatar);

// Admin-only routes
router.get('/', roleAuth('superadmin'), getAllUsers);
router.get('/:id', roleAuth('superadmin'), getUserById);
router.delete('/:id', roleAuth('superadmin'), deleteUser);

router.put(
  '/:id/reset-password',
  roleAuth('superadmin'),
  [
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  adminResetPassword
);

router.patch('/:id/toggle-status', roleAuth('superadmin'), toggleUserStatus);

module.exports = router;
