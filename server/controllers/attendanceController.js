const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Check in (mark attendance)
 * @route   POST /api/v1/attendance/check-in
 * @access  Private
 */
const checkIn = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    // Get today's date (without time)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existing = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (existing) {
      return ApiResponse.error(res, 'You have already checked in today', 400);
    }

    const now = new Date();

    // Determine if late (after 9:30 AM)
    const lateThreshold = new Date(today);
    lateThreshold.setHours(9, 30, 0, 0);
    const status = now > lateThreshold ? 'late' : 'present';

    const attendance = await Attendance.create({
      employee: employee._id,
      date: today,
      checkIn: now,
      status,
    });

    ApiResponse.created(res, attendance, `Checked in at ${now.toLocaleTimeString()}`);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check out
 * @route   PUT /api/v1/attendance/check-out
 * @access  Private
 */
const checkOut = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (!attendance) {
      return ApiResponse.error(res, 'You have not checked in today', 400);
    }

    if (attendance.checkOut) {
      return ApiResponse.error(res, 'You have already checked out today', 400);
    }

    attendance.checkOut = new Date();

    // Check work hours — if less than 4 hours, mark as half-day
    const diffMs = attendance.checkOut.getTime() - attendance.checkIn.getTime();
    const workHours = diffMs / (1000 * 60 * 60);

    if (workHours < 4 && attendance.status !== 'late') {
      attendance.status = 'half-day';
    }

    await attendance.save();

    ApiResponse.success(
      res,
      attendance,
      `Checked out at ${attendance.checkOut.toLocaleTimeString()}. Worked ${attendance.workHours} hours.`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get my attendance history
 * @route   GET /api/v1/attendance/my
 * @access  Private
 */
const getMyAttendance = async (req, res, next) => {
  try {
    const { month, year, page = 1, limit = 31 } = req.query;

    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const query = { employee: employee._id };

    // Filter by month/year
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0); // Last day of month
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const total = await Attendance.countDocuments(query);

    const attendance = await Attendance.find(query)
      .sort({ date: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, attendance, {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get attendance for all employees (admin view)
 * @route   GET /api/v1/attendance
 * @access  Private (Super Admin, HR)
 */
const getAllAttendance = async (req, res, next) => {
  try {
    const {
      date,
      employee,
      department,
      status,
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.date = { $gte: targetDate, $lt: nextDay };
    }

    if (employee) query.employee = employee;
    if (status) query.status = status;

    // Filter by department — get all employees in that department first
    if (department) {
      const deptEmployees = await Employee.find({ department }).select('_id');
      query.employee = { $in: deptEmployees.map((e) => e._id) };
    }

    const total = await Attendance.countDocuments(query);

    const attendance = await Attendance.find(query)
      .populate({
        path: 'employee',
        select: 'employeeCode designation',
        populate: [
          { path: 'user', select: 'name email avatar' },
          { path: 'department', select: 'name' },
        ],
      })
      .sort({ date: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, attendance, {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get monthly attendance statistics
 * @route   GET /api/v1/attendance/stats
 * @access  Private
 */
const getAttendanceStats = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const currentMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0);
    endDate.setHours(23, 59, 59, 999);

    let employeeFilter;

    // If employee role, only show their own stats
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (!employee) {
        return ApiResponse.error(res, 'Employee profile not found', 404);
      }
      employeeFilter = employee._id;
    }

    const matchStage = {
      date: { $gte: startDate, $lte: endDate },
    };
    if (employeeFilter) matchStage.employee = employeeFilter;

    const stats = await Attendance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Total working days (excluding weekends)
    let workingDays = 0;
    const current = new Date(startDate);
    while (current <= endDate && current <= new Date()) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) workingDays++;
      current.setDate(current.getDate() + 1);
    }

    const result = {
      month: currentMonth,
      year: currentYear,
      workingDays,
      present: 0,
      absent: 0,
      late: 0,
      halfDay: 0,
      onLeave: 0,
    };

    stats.forEach((s) => {
      switch (s._id) {
        case 'present': result.present = s.count; break;
        case 'absent': result.absent = s.count; break;
        case 'late': result.late = s.count; break;
        case 'half-day': result.halfDay = s.count; break;
        case 'on-leave': result.onLeave = s.count; break;
      }
    });

    const totalMarked = result.present + result.late + result.halfDay;
    result.attendancePercentage = workingDays > 0
      ? Math.round((totalMarked / workingDays) * 100)
      : 0;

    ApiResponse.success(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get today's attendance status for logged-in employee
 * @route   GET /api/v1/attendance/today
 * @access  Private
 */
const getTodayAttendance = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    ApiResponse.success(res, attendance);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getAttendanceStats,
  getTodayAttendance,
};
