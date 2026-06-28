const express = require('express');
const router = express.Router();

const {
  getDashboardStats,
  getDepartmentDistribution,
  getMonthlyJoinings,
  getRecentActivities,
  getEmployeeDashboardStats,
} = require('../controllers/dashboardController');

const protect = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

// All routes require authentication
router.use(protect);

// Employee dashboard
router.get('/employee-stats', getEmployeeDashboardStats);

// Admin/HR dashboard
router.get('/stats', roleAuth('superadmin', 'hr'), getDashboardStats);
router.get(
  '/department-distribution',
  roleAuth('superadmin', 'hr'),
  getDepartmentDistribution
);
router.get(
  '/monthly-joinings',
  roleAuth('superadmin', 'hr'),
  getMonthlyJoinings
);
router.get(
  '/recent-activities',
  roleAuth('superadmin', 'hr'),
  getRecentActivities
);

module.exports = router;
