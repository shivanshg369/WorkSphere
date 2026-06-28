const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getMyProfile,
} = require('../controllers/employeeController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(protect);

// Employee's own profile
router.get('/me', getMyProfile);

// Admin/HR routes
router.get('/', roleAuth('superadmin', 'hr'), getEmployees);

router.post(
  '/',
  roleAuth('superadmin', 'hr'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('department').notEmpty().withMessage('Department is required'),
    body('designation').trim().notEmpty().withMessage('Designation is required'),
    body('salary')
      .isNumeric()
      .withMessage('Salary must be a number')
      .custom((value) => value >= 0)
      .withMessage('Salary cannot be negative'),
  ],
  validate,
  createEmployee
);

router.get('/:id', getEmployee);

router.put(
  '/:id',
  roleAuth('superadmin', 'hr'),
  [
    body('email')
      .optional()
      .isEmail()
      .withMessage('Please enter a valid email'),
    body('salary')
      .optional()
      .isNumeric()
      .withMessage('Salary must be a number'),
  ],
  validate,
  updateEmployee
);

router.delete('/:id', roleAuth('superadmin', 'hr'), deleteEmployee);

module.exports = router;
