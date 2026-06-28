const Employee = require('../models/Employee');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');
const generateEmployeeId = require('../utils/generateEmployeeId');
const ApiResponse = require('../utils/apiResponse');
const { PAGINATION } = require('../utils/constants');

/**
 * @desc    Get all employees with search, filter, and pagination
 * @route   GET /api/v1/employees
 * @access  Private (Super Admin, HR)
 */
const getEmployees = async (req, res, next) => {
  try {
    const {
      search,
      department,
      status,
      page = PAGINATION.DEFAULT_PAGE,
      limit = PAGINATION.DEFAULT_LIMIT,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const query = {};

    // Search by name or employee code
    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      // We need to find matching user IDs first for name search
      const matchingUsers = await User.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex },
        ],
      }).select('_id');

      const userIds = matchingUsers.map((u) => u._id);

      query.$or = [
        { user: { $in: userIds } },
        { employeeCode: searchRegex },
        { designation: searchRegex },
      ];
    }

    if (department) query.department = department;
    if (status) query.status = status;

    const effectiveLimit = Math.min(
      parseInt(limit),
      PAGINATION.MAX_LIMIT
    );

    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const total = await Employee.countDocuments(query);

    const employees = await Employee.find(query)
      .populate('user', 'name email avatar role')
      .populate('department', 'name')
      .sort(sort)
      .skip((parseInt(page) - 1) * effectiveLimit)
      .limit(effectiveLimit);

    ApiResponse.paginated(res, employees, {
      total,
      page: parseInt(page),
      limit: effectiveLimit,
      pages: Math.ceil(total / effectiveLimit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single employee
 * @route   GET /api/v1/employees/:id
 * @access  Private
 */
const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('user', 'name email avatar role')
      .populate('department', 'name description');

    if (!employee) {
      return ApiResponse.notFound(res, 'Employee');
    }

    ApiResponse.success(res, employee);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create employee (also creates a user account)
 * @route   POST /api/v1/employees
 * @access  Private (Super Admin, HR)
 */
const createEmployee = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      designation,
      phone,
      dateOfBirth,
      gender,
      address,
      joiningDate,
      salary,
      emergencyContact,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, 'User with this email already exists', 409);
    }

    // Generate employee code
    const employeeCode = await generateEmployeeId();

    // Create user account
    const user = await User.create({
      name,
      email,
      password: password || 'Employee@123', // Default password
      role: role || 'employee',
    });

    // Create employee record
    const employee = await Employee.create({
      employeeCode,
      user: user._id,
      department,
      designation,
      phone,
      dateOfBirth,
      gender,
      address,
      joiningDate: joiningDate || new Date(),
      salary,
      emergencyContact,
    });

    // Link employee to user
    user.employee = employee._id;
    await user.save({ validateBeforeSave: false });

    // Return populated employee
    const populatedEmployee = await Employee.findById(employee._id)
      .populate('user', 'name email avatar role')
      .populate('department', 'name');

    ApiResponse.created(res, populatedEmployee, 'Employee created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update employee
 * @route   PUT /api/v1/employees/:id
 * @access  Private (Super Admin, HR)
 */
const updateEmployee = async (req, res, next) => {
  try {
    const {
      name,
      email,
      department,
      designation,
      phone,
      dateOfBirth,
      gender,
      address,
      joiningDate,
      salary,
      status,
      emergencyContact,
    } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return ApiResponse.notFound(res, 'Employee');
    }

    // Update employee fields
    if (department) employee.department = department;
    if (designation) employee.designation = designation;
    if (phone !== undefined) employee.phone = phone;
    if (dateOfBirth) employee.dateOfBirth = dateOfBirth;
    if (gender) employee.gender = gender;
    if (address) employee.address = { ...employee.address, ...address };
    if (joiningDate) employee.joiningDate = joiningDate;
    if (salary !== undefined) employee.salary = salary;
    if (status) employee.status = status;
    if (emergencyContact) {
      employee.emergencyContact = {
        ...employee.emergencyContact,
        ...emergencyContact,
      };
    }

    await employee.save();

    // Update user name/email if provided
    if (name || email) {
      const updateData = {};
      if (name) updateData.name = name;
      if (email) {
        const existingUser = await User.findOne({
          email,
          _id: { $ne: employee.user },
        });
        if (existingUser) {
          return ApiResponse.error(res, 'Email is already in use', 409);
        }
        updateData.email = email;
      }
      await User.findByIdAndUpdate(employee.user, updateData);
    }

    const updatedEmployee = await Employee.findById(req.params.id)
      .populate('user', 'name email avatar role')
      .populate('department', 'name');

    ApiResponse.success(res, updatedEmployee, 'Employee updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete employee
 * @route   DELETE /api/v1/employees/:id
 * @access  Private (Super Admin, HR)
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('user', 'avatar');

    if (!employee) {
      return ApiResponse.notFound(res, 'Employee');
    }

    // Delete user avatar from Cloudinary
    if (employee.user?.avatar?.public_id) {
      await cloudinary.uploader.destroy(employee.user.avatar.public_id);
    }

    // Delete associated user account
    await User.findByIdAndDelete(employee.user._id);

    // Delete employee record
    await Employee.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'Employee deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get my employee profile (for logged-in employee)
 * @route   GET /api/v1/employees/me
 * @access  Private
 */
const getMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id })
      .populate('user', 'name email avatar role')
      .populate('department', 'name description');

    if (!employee) {
      return ApiResponse.notFound(res, 'Employee profile');
    }

    ApiResponse.success(res, employee);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getMyProfile,
};
