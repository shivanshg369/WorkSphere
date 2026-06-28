const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Apply for leave
 * @route   POST /api/v1/leaves
 * @access  Private
 */
const applyLeave = async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;

    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return ApiResponse.error(res, 'Start date cannot be after end date', 400);
    }

    if (start < new Date().setHours(0, 0, 0, 0)) {
      return ApiResponse.error(res, 'Cannot apply leave for past dates', 400);
    }

    // Check for overlapping leave requests
    const overlapping = await Leave.findOne({
      employee: employee._id,
      status: { $ne: 'rejected' },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } },
      ],
    });

    if (overlapping) {
      return ApiResponse.error(
        res,
        'You already have a leave request for overlapping dates',
        400
      );
    }

    const leave = await Leave.create({
      employee: employee._id,
      type,
      startDate: start,
      endDate: end,
      reason,
    });

    ApiResponse.created(res, leave, 'Leave request submitted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get my leave history
 * @route   GET /api/v1/leaves/my
 * @access  Private
 */
const getMyLeaves = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const query = { employee: employee._id };
    if (status) query.status = status;

    const total = await Leave.countDocuments(query);

    const leaves = await Leave.find(query)
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, leaves, {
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
 * @desc    Get all leave requests (admin view)
 * @route   GET /api/v1/leaves
 * @access  Private (Super Admin, HR)
 */
const getAllLeaves = async (req, res, next) => {
  try {
    const {
      status,
      type,
      employee,
      department,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (employee) query.employee = employee;

    // Filter by department
    if (department) {
      const deptEmployees = await Employee.find({ department }).select('_id');
      query.employee = { $in: deptEmployees.map((e) => e._id) };
    }

    const total = await Leave.countDocuments(query);

    const leaves = await Leave.find(query)
      .populate({
        path: 'employee',
        select: 'employeeCode designation',
        populate: [
          { path: 'user', select: 'name email avatar' },
          { path: 'department', select: 'name' },
        ],
      })
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, leaves, {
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
 * @desc    Approve or reject leave
 * @route   PUT /api/v1/leaves/:id
 * @access  Private (Super Admin, HR)
 */
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, adminRemarks } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return ApiResponse.error(res, 'Status must be approved or rejected', 400);
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return ApiResponse.notFound(res, 'Leave request');
    }

    if (leave.status !== 'pending') {
      return ApiResponse.error(res, 'This leave has already been processed', 400);
    }

    leave.status = status;
    leave.approvedBy = req.user._id;
    if (adminRemarks) leave.adminRemarks = adminRemarks;

    await leave.save();

    const updated = await Leave.findById(req.params.id)
      .populate({
        path: 'employee',
        select: 'employeeCode designation',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('approvedBy', 'name');

    ApiResponse.success(
      res,
      updated,
      `Leave request ${status} successfully`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete leave request (only pending)
 * @route   DELETE /api/v1/leaves/:id
 * @access  Private
 */
const deleteLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return ApiResponse.notFound(res, 'Leave request');
    }

    // Employees can only delete their own pending leaves
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (leave.employee.toString() !== employee._id.toString()) {
        return ApiResponse.forbidden(res, 'You can only delete your own leave requests');
      }
      if (leave.status !== 'pending') {
        return ApiResponse.error(res, 'Can only delete pending leave requests', 400);
      }
    }

    await Leave.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'Leave request deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
  deleteLeave,
};
