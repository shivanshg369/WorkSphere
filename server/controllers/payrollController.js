const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const ApiResponse = require('../utils/apiResponse');
const { generatePayslipPDF } = require('../services/pdfService');
const User = require('../models/User');

/**
 * @desc    Generate payroll for an employee
 * @route   POST /api/v1/payroll
 * @access  Private (Super Admin, HR)
 */
const generatePayroll = async (req, res, next) => {
  try {
    const {
      employeeId,
      month,
      year,
      basicSalary,
      allowances,
      deductions,
      bonus,
      remarks,
    } = req.body;

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return ApiResponse.notFound(res, 'Employee');
    }

    // Check if payroll already exists for this month/year
    const existing = await Payroll.findOne({
      employee: employeeId,
      month,
      year,
    });

    if (existing) {
      return ApiResponse.error(
        res,
        `Payroll for this employee already exists for ${month}/${year}`,
        409
      );
    }

    const payroll = await Payroll.create({
      employee: employeeId,
      month,
      year,
      basicSalary: basicSalary || employee.salary,
      allowances: allowances || {},
      deductions: deductions || {},
      bonus: bonus || 0,
      netSalary: 0, // Will be calculated in pre-save hook
      generatedBy: req.user._id,
      remarks,
    });

    const populated = await Payroll.findById(payroll._id)
      .populate({
        path: 'employee',
        select: 'employeeCode designation salary',
        populate: [
          { path: 'user', select: 'name email' },
          { path: 'department', select: 'name' },
        ],
      })
      .populate('generatedBy', 'name');

    ApiResponse.created(res, populated, 'Payroll generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all payroll records
 * @route   GET /api/v1/payroll
 * @access  Private (Super Admin, HR)
 */
const getAllPayroll = async (req, res, next) => {
  try {
    const {
      month,
      year,
      status,
      employee,
      department,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};
    if (month) query.month = parseInt(month);
    if (year) query.year = parseInt(year);
    if (status) query.status = status;
    if (employee) query.employee = employee;

    if (department) {
      const deptEmployees = await Employee.find({ department }).select('_id');
      query.employee = { $in: deptEmployees.map((e) => e._id) };
    }

    const total = await Payroll.countDocuments(query);

    const payroll = await Payroll.find(query)
      .populate({
        path: 'employee',
        select: 'employeeCode designation salary',
        populate: [
          { path: 'user', select: 'name email avatar' },
          { path: 'department', select: 'name' },
        ],
      })
      .populate('generatedBy', 'name')
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, payroll, {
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
 * @desc    Get my payroll history (employee view)
 * @route   GET /api/v1/payroll/my
 * @access  Private
 */
const getMyPayroll = async (req, res, next) => {
  try {
    const { page = 1, limit = 12 } = req.query;

    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee) {
      return ApiResponse.error(res, 'Employee profile not found', 404);
    }

    const query = { employee: employee._id };
    const total = await Payroll.countDocuments(query);

    const payroll = await Payroll.find(query)
      .sort({ year: -1, month: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, payroll, {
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
 * @desc    Update payroll status (mark as paid)
 * @route   PUT /api/v1/payroll/:id
 * @access  Private (Super Admin, HR)
 */
const updatePayroll = async (req, res, next) => {
  try {
    const { status, paymentDate } = req.body;

    const payroll = await Payroll.findById(req.params.id);

    if (!payroll) {
      return ApiResponse.notFound(res, 'Payroll record');
    }

    if (status) payroll.status = status;
    if (status === 'paid') {
      payroll.paymentDate = paymentDate || new Date();
    }

    await payroll.save();

    const updated = await Payroll.findById(req.params.id)
      .populate({
        path: 'employee',
        select: 'employeeCode designation',
        populate: { path: 'user', select: 'name email' },
      });

    ApiResponse.success(res, updated, 'Payroll updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download payslip PDF
 * @route   GET /api/v1/payroll/:id/payslip
 * @access  Private
 */
const downloadPayslip = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate({
        path: 'employee',
        populate: { path: 'department', select: 'name' },
      });

    if (!payroll) {
      return ApiResponse.notFound(res, 'Payroll record');
    }

    // If employee, verify they own this payroll
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (payroll.employee._id.toString() !== employee._id.toString()) {
        return ApiResponse.forbidden(res, 'Not authorized to view this payslip');
      }
    }

    const user = await User.findById(payroll.employee.user).select('name email');

    const pdfBuffer = await generatePayslipPDF(
      payroll.toObject(),
      payroll.employee.toObject(),
      user.toObject()
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=payslip-${user.name.replace(/\s+/g, '_')}-${payroll.month}-${payroll.year}.pdf`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete payroll record
 * @route   DELETE /api/v1/payroll/:id
 * @access  Private (Super Admin)
 */
const deletePayroll = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id);

    if (!payroll) {
      return ApiResponse.notFound(res, 'Payroll record');
    }

    if (payroll.status === 'paid') {
      return ApiResponse.error(res, 'Cannot delete a paid payroll record', 400);
    }

    await Payroll.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'Payroll record deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generatePayroll,
  getAllPayroll,
  getMyPayroll,
  updatePayroll,
  downloadPayslip,
  deletePayroll,
};
