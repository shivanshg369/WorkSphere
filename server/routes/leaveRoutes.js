const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
  deleteLeave,
} = require('../controllers/leaveController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(protect);

// Employee routes
router.post(
  '/',
  [
    body('type')
      .isIn(['sick', 'casual', 'annual', 'maternity', 'paternity', 'unpaid', 'other'])
      .withMessage('Invalid leave type'),
    body('startDate').isISO8601().withMessage('Start date must be a valid date'),
    body('endDate').isISO8601().withMessage('End date must be a valid date'),
    body('reason').trim().notEmpty().withMessage('Reason is required'),
  ],
  validate,
  applyLeave
);

router.get('/my', getMyLeaves);

// Admin/HR routes
router.get('/', roleAuth('superadmin', 'hr'), getAllLeaves);

router.put(
  '/:id',
  roleAuth('superadmin', 'hr'),
  [
    body('status')
      .isIn(['approved', 'rejected'])
      .withMessage('Status must be approved or rejected'),
  ],
  validate,
  updateLeaveStatus
);

// Both employee (own pending) and admin can delete
router.delete('/:id', deleteLeave);

module.exports = router;
