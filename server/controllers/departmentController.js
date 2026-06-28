const Department = require('../models/Department');
const Employee = require('../models/Employee');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Get all departments
 * @route   GET /api/v1/departments
 * @access  Private
 */
const getDepartments = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;

    const query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const total = await Department.countDocuments(query);

    const departments = await Department.find(query)
      .populate('head', 'name email')
      .populate('createdBy', 'name')
      .populate('employeeCount')
      .sort({ name: 1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, departments, {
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
 * @desc    Get single department
 * @route   GET /api/v1/departments/:id
 * @access  Private
 */
const getDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('head', 'name email avatar')
      .populate('createdBy', 'name')
      .populate('employeeCount');

    if (!department) {
      return ApiResponse.notFound(res, 'Department');
    }

    // Get employees in this department
    const employees = await Employee.find({ department: req.params.id })
      .populate('user', 'name email avatar')
      .select('employeeCode designation status')
      .limit(50);

    ApiResponse.success(res, { department, employees });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create department
 * @route   POST /api/v1/departments
 * @access  Private (Super Admin, HR)
 */
const createDepartment = async (req, res, next) => {
  try {
    const { name, description, head } = req.body;

    // Check for duplicate department name
    const existing = await Department.findOne({
      name: { $regex: `^${name}$`, $options: 'i' },
    });

    if (existing) {
      return ApiResponse.error(res, 'A department with this name already exists', 409);
    }

    const department = await Department.create({
      name,
      description,
      head,
      createdBy: req.user._id,
    });

    const populated = await Department.findById(department._id)
      .populate('head', 'name email')
      .populate('createdBy', 'name');

    ApiResponse.created(res, populated, 'Department created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update department
 * @route   PUT /api/v1/departments/:id
 * @access  Private (Super Admin, HR)
 */
const updateDepartment = async (req, res, next) => {
  try {
    const { name, description, head, isActive } = req.body;

    const department = await Department.findById(req.params.id);

    if (!department) {
      return ApiResponse.notFound(res, 'Department');
    }

    // Check for duplicate name if name is being changed
    if (name && name !== department.name) {
      const existing = await Department.findOne({
        name: { $regex: `^${name}$`, $options: 'i' },
        _id: { $ne: req.params.id },
      });
      if (existing) {
        return ApiResponse.error(res, 'A department with this name already exists', 409);
      }
    }

    if (name) department.name = name;
    if (description !== undefined) department.description = description;
    if (head !== undefined) department.head = head || null;
    if (isActive !== undefined) department.isActive = isActive;

    await department.save();

    const updated = await Department.findById(req.params.id)
      .populate('head', 'name email')
      .populate('createdBy', 'name')
      .populate('employeeCount');

    ApiResponse.success(res, updated, 'Department updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete department
 * @route   DELETE /api/v1/departments/:id
 * @access  Private (Super Admin)
 */
const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return ApiResponse.notFound(res, 'Department');
    }

    // Check if there are employees in this department
    const employeeCount = await Employee.countDocuments({
      department: req.params.id,
    });

    if (employeeCount > 0) {
      return ApiResponse.error(
        res,
        `Cannot delete department. ${employeeCount} employee(s) are assigned to it.`,
        400
      );
    }

    await Department.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'Department deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
