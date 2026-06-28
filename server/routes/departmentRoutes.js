const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(protect);

// Read access for all authenticated users
router.get('/', getDepartments);
router.get('/:id', getDepartment);

// Write access for admin/HR only
router.post(
  '/',
  roleAuth('superadmin', 'hr'),
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters'),
  ],
  validate,
  createDepartment
);

router.put(
  '/:id',
  roleAuth('superadmin', 'hr'),
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Department name cannot be empty'),
  ],
  validate,
  updateDepartment
);

router.delete('/:id', roleAuth('superadmin'), deleteDepartment);

module.exports = router;
