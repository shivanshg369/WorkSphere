const Employee = require('../models/Employee');
const Department = require('../models/Department');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const Announcement = require('../models/Announcement');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/v1/dashboard/stats
 * @access  Private (Super Admin, HR)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalEmployees,
      activeEmployees,
      totalDepartments,
      pendingLeaves,
      todayPresent,
      totalUsers,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Department.countDocuments({ isActive: true }),
      Leave.countDocuments({ status: 'pending' }),
      (() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return Attendance.countDocuments({
          date: today,
          status: { $in: ['present', 'late'] },
        });
      })(),
      User.countDocuments(),
    ]);

    // Calculate attendance percentage for today
    const attendancePercentage = activeEmployees > 0
      ? Math.round((todayPresent / activeEmployees) * 100)
      : 0;

    ApiResponse.success(res, {
      totalEmployees,
      activeEmployees,
      totalDepartments,
      pendingLeaves,
      todayPresent,
      totalUsers,
      attendancePercentage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get department distribution
 * @route   GET /api/v1/dashboard/department-distribution
 * @access  Private (Super Admin, HR)
 */
const getDepartmentDistribution = async (req, res, next) => {
  try {
    const distribution = await Employee.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $project: {
          name: '$department.name',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    ApiResponse.success(res, distribution);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get monthly joinings for the past 12 months
 * @route   GET /api/v1/dashboard/monthly-joinings
 * @access  Private (Super Admin, HR)
 */
const getMonthlyJoinings = async (req, res, next) => {
  try {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const joinings = await Employee.aggregate([
      {
        $match: {
          joiningDate: { $gte: twelveMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$joiningDate' },
            year: { $year: '$joiningDate' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    // Build a complete 12-month array including months with zero joinings
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const found = joinings.find(
        (j) => j._id.month === month && j._id.year === year
      );

      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];

      months.push({
        month: monthNames[month - 1],
        year,
        count: found ? found.count : 0,
      });
    }

    ApiResponse.success(res, months);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recent activities
 * @route   GET /api/v1/dashboard/recent-activities
 * @access  Private (Super Admin, HR)
 */
const getRecentActivities = async (req, res, next) => {
  try {
    const [recentLeaves, recentEmployees, recentAnnouncements] =
      await Promise.all([
        Leave.find()
          .populate({
            path: 'employee',
            select: 'employeeCode',
            populate: { path: 'user', select: 'name avatar' },
          })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
        Employee.find()
          .populate('user', 'name avatar')
          .populate('department', 'name')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
        Announcement.find()
          .populate('createdBy', 'name')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    // Combine and sort all activities by date
    const activities = [];

    recentLeaves.forEach((leave) => {
      activities.push({
        type: 'leave',
        message: `${leave.employee?.user?.name || 'Unknown'} applied for ${leave.type} leave`,
        status: leave.status,
        date: leave.createdAt,
        avatar: leave.employee?.user?.avatar,
      });
    });

    recentEmployees.forEach((emp) => {
      activities.push({
        type: 'employee',
        message: `${emp.user?.name || 'Unknown'} joined ${emp.department?.name || 'the company'}`,
        date: emp.createdAt,
        avatar: emp.user?.avatar,
      });
    });

    recentAnnouncements.forEach((ann) => {
      activities.push({
        type: 'announcement',
        message: `${ann.createdBy?.name || 'Admin'} posted: ${ann.title}`,
        date: ann.createdAt,
      });
    });

    // Sort by date, most recent first
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));

    ApiResponse.success(res, activities.slice(0, 10));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get employee dashboard stats (for employee role)
 * @route   GET /api/v1/dashboard/employee-stats
 * @access  Private
 */
const getEmployeeDashboardStats = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const [
      monthlyAttendance,
      pendingLeaves,
      approvedLeaves,
      latestPayroll,
      announcements,
    ] = await Promise.all([
      Attendance.countDocuments({
        employee: employee._id,
        date: { $gte: startOfMonth, $lte: endOfMonth },
        status: { $in: ['present', 'late'] },
      }),
      Leave.countDocuments({
        employee: employee._id,
        status: 'pending',
      }),
      Leave.countDocuments({
        employee: employee._id,
        status: 'approved',
        startDate: { $gte: startOfMonth },
      }),
      Payroll.findOne({ employee: employee._id })
        .sort({ year: -1, month: -1 })
        .select('month year netSalary status'),
      Announcement.countDocuments({
        isActive: true,
        $or: [
          { department: null },
          { department: employee.department },
        ],
      }),
    ]);

    // Working days this month so far
    let workingDays = 0;
    const current = new Date(startOfMonth);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    while (current <= today && current <= endOfMonth) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) workingDays++;
      current.setDate(current.getDate() + 1);
    }

    ApiResponse.success(res, {
      monthlyAttendance,
      workingDays,
      attendancePercentage: workingDays > 0
        ? Math.round((monthlyAttendance / workingDays) * 100)
        : 0,
      pendingLeaves,
      approvedLeaves,
      latestPayroll,
      announcementCount: announcements,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getDepartmentDistribution,
  getMonthlyJoinings,
  getRecentActivities,
  getEmployeeDashboardStats,
};
