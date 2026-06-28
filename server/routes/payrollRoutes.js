const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  generatePayroll,
  getAllPayroll,
  getMyPayroll,
  updatePayroll,
  downloadPayslip,
  deletePayroll,
} = require('../controllers/payrollController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(protect);

// Employee route
router.get('/my', getMyPayroll);

// Payslip download (accessible by both employee and admin)
router.get('/:id/payslip', downloadPayslip);

// Admin/HR routes
router.get('/', roleAuth('superadmin', 'hr'), getAllPayroll);

router.post(
  '/',
  roleAuth('superadmin', 'hr'),
  [
    body('employeeId').notEmpty().withMessage('Employee ID is required'),
    body('month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    body('year')
      .isInt({ min: 2020 })
      .withMessage('Year must be 2020 or later'),
  ],
  validate,
  generatePayroll
);

router.put(
  '/:id',
  roleAuth('superadmin', 'hr'),
  [
    body('status')
      .optional()
      .isIn(['pending', 'paid', 'cancelled'])
      .withMessage('Invalid status'),
  ],
  validate,
  updatePayroll
);

router.delete('/:id', roleAuth('superadmin'), deletePayroll);

module.exports = router;
