const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(protect);

// Read access for all authenticated users
router.get('/', getAnnouncements);
router.get('/:id', getAnnouncement);

// Write access for admin/HR only
router.post(
  '/',
  roleAuth('superadmin', 'hr'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').trim().notEmpty().withMessage('Content is required'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority'),
  ],
  validate,
  createAnnouncement
);

router.put(
  '/:id',
  roleAuth('superadmin', 'hr'),
  [
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty'),
    body('content')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Content cannot be empty'),
  ],
  validate,
  updateAnnouncement
);

router.delete('/:id', roleAuth('superadmin', 'hr'), deleteAnnouncement);

module.exports = router;
