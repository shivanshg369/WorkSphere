const express = require('express');
const router = express.Router();

const {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getAttendanceStats,
  getTodayAttendance,
} = require('../controllers/attendanceController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

// All routes require authentication
router.use(protect);

// Employee routes
router.post('/check-in', checkIn);
router.put('/check-out', checkOut);
router.get('/my', getMyAttendance);
router.get('/today', getTodayAttendance);
router.get('/stats', getAttendanceStats);

// Admin/HR routes
router.get('/', roleAuth('superadmin', 'hr'), getAllAttendance);

module.exports = router;
