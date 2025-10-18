const User = require('../models/User');
const Leave = require('../models/Leave');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee', isActive: true });
    const totalLeaves = await Leave.countDocuments();
    const pendingLeaves = await Leave.countDocuments({ status: 'pending' });
    
    // Get leave statistics by type and status
    const leaveStats = await Leave.aggregate([
      {
        $group: {
          _id: { type: '$leaveType', status: '$status' },
          count: { $sum: 1 },
          totalDays: { $sum: '$numberOfDays' }
        }
      }
    ]);

    // Get recent leaves (including all statuses for admin)
    const recentLeaves = await Leave.find()
      .populate('user', 'name email employeeId department')
      .sort({ createdAt: -1 })
      .limit(10);

    // Get monthly leave trends
    const monthlyTrends = await Leave.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    res.json({
      totalEmployees,
      totalLeaves,
      pendingLeaves,
      leaveStats,
      recentLeaves,
      monthlyTrends
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all leaves with filters
// @route   GET /api/admin/leaves
// @access  Private/Admin
const getAllLeaves = async (req, res) => {
  try {
    const { status, leaveType, page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (leaveType && leaveType !== 'all') query.leaveType = leaveType;

    // Search in employee name, email, or employeeId
    if (search) {
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { employeeId: { $regex: search, $options: 'i' } }
        ],
        role: 'employee'
      }).select('_id');
      
      query.user = { $in: users.map(u => u._id) };
    }

    const leaves = await Leave.find(query)
      .populate('user', 'name email employeeId department')
      .populate('processedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Leave.countDocuments(query);

    // Get status counts for filters
    const statusCounts = await Leave.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      leaves,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      statusCounts
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update leave status
// @route   PUT /api/admin/leaves/:id/status
// @access  Private/Admin
const updateLeaveStatus = async (req, res) => {
  try {
    const { status, adminComment } = req.body;
    const leave = await Leave.findById(req.params.id).populate('user');
    
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave status already updated' });
    }

    if (status === 'approved') {
      const user = await User.findById(leave.user._id);
      if (user.leaveBalance[leave.leaveType] < leave.numberOfDays) {
        return res.status(400).json({ 
          message: 'Employee does not have sufficient leave balance' 
        });
      }
      user.leaveBalance[leave.leaveType] -= leave.numberOfDays;
      await user.save();
    }

    leave.status = status;
    if (adminComment) leave.adminComment = adminComment;
    leave.processedBy = req.user._id;
    leave.processedAt = new Date();
    
    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate('user', 'name email employeeId department')
      .populate('processedBy', 'name');

    res.json({
      message: `Leave ${status} successfully`,
      leave: updatedLeave
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get leave by ID
// @route   GET /api/admin/leaves/:id
// @access  Private/Admin
const getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('user', 'name email employeeId department leaveBalance')
      .populate('processedBy', 'name email');

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    res.json(leave);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get pending leaves count for notifications
// @route   GET /api/admin/leaves/pending/count
// @access  Private/Admin
const getPendingLeavesCount = async (req, res) => {
  try {
    const count = await Leave.countDocuments({ status: 'pending' });
    res.json({ count });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all employees
// @route   GET /api/admin/employees
// @access  Private/Admin
const getAllEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { role: 'employee' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }

    const employees = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({ employees, totalPages: Math.ceil(total / limit), currentPage: parseInt(page), total });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Create a new employee
// @route   POST /api/admin/employees
// @access  Private/Admin
const createEmployee = async (req, res) => {
  try {
    const { name, email, password, department, leaveBalance } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password, department, leaveBalance, role: 'employee' });
    const created = await User.findById(user._id).select('-password');

    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/admin/employees/:id
// @access  Private/Admin
const updateEmployee = async (req, res) => {
  try {
    const { name, email, department, isActive, leaveBalance } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: 'Employee not found' });

    user.name = name ?? user.name;
    user.email = email ?? user.email;
    user.department = department ?? user.department;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (leaveBalance) user.leaveBalance = { ...user.leaveBalance, ...leaveBalance };

    await user.save();

    res.json({ message: 'Employee updated', user: await User.findById(user._id).select('-password') });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/admin/employees/:id
// @access  Private/Admin
const deleteEmployee = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Employee not found' });
    await user.remove();
    res.json({ message: 'Employee removed' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get single employee leave balance
// @route   GET /api/admin/employees/:id/leave-balance
// @access  Private/Admin
const getEmployeeLeaveBalance = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name email employeeId leaveBalance');
    if (!user) return res.status(404).json({ message: 'Employee not found' });
    res.json({ leaveBalance: user.leaveBalance, user: { name: user.name, email: user.email, employeeId: user.employeeId } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getAllLeaves,
  updateLeaveStatus,
  getEmployeeLeaveBalance,
  getLeaveById,
  getPendingLeavesCount
};