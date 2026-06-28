const Announcement = require('../models/Announcement');
const ApiResponse = require('../utils/apiResponse');

/**
 * @desc    Get all announcements
 * @route   GET /api/v1/announcements
 * @access  Private
 */
const getAnnouncements = async (req, res, next) => {
  try {
    const { priority, page = 1, limit = 10 } = req.query;

    const query = {
      isActive: true,
      $or: [
        { expiresAt: { $gt: new Date() } },
        { expiresAt: null },
      ],
    };

    if (priority) query.priority = priority;

    // If employee, only show company-wide or their department's announcements
    if (req.user.role === 'employee' && req.user.employee) {
      const Employee = require('../models/Employee');
      const employee = await Employee.findById(req.user.employee);
      if (employee) {
        query.$and = [
          {
            $or: [
              { department: null },
              { department: employee.department },
            ],
          },
        ];
      }
    }

    const total = await Announcement.countDocuments(query);

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'name avatar')
      .populate('department', 'name')
      .sort({ priority: -1, createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    ApiResponse.paginated(res, announcements, {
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
 * @desc    Get single announcement
 * @route   GET /api/v1/announcements/:id
 * @access  Private
 */
const getAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'name avatar')
      .populate('department', 'name');

    if (!announcement) {
      return ApiResponse.notFound(res, 'Announcement');
    }

    ApiResponse.success(res, announcement);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create announcement
 * @route   POST /api/v1/announcements
 * @access  Private (Super Admin, HR)
 */
const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, priority, department, expiresAt } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      priority: priority || 'medium',
      department: department || null,
      expiresAt: expiresAt || null,
      createdBy: req.user._id,
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('createdBy', 'name avatar')
      .populate('department', 'name');

    ApiResponse.created(res, populated, 'Announcement posted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update announcement
 * @route   PUT /api/v1/announcements/:id
 * @access  Private (Super Admin, HR)
 */
const updateAnnouncement = async (req, res, next) => {
  try {
    const { title, content, priority, department, expiresAt, isActive } = req.body;

    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return ApiResponse.notFound(res, 'Announcement');
    }

    if (title) announcement.title = title;
    if (content) announcement.content = content;
    if (priority) announcement.priority = priority;
    if (department !== undefined) announcement.department = department || null;
    if (expiresAt !== undefined) announcement.expiresAt = expiresAt;
    if (isActive !== undefined) announcement.isActive = isActive;

    await announcement.save();

    const updated = await Announcement.findById(req.params.id)
      .populate('createdBy', 'name avatar')
      .populate('department', 'name');

    ApiResponse.success(res, updated, 'Announcement updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete announcement
 * @route   DELETE /api/v1/announcements/:id
 * @access  Private (Super Admin, HR)
 */
const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return ApiResponse.notFound(res, 'Announcement');
    }

    await Announcement.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'Announcement deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
