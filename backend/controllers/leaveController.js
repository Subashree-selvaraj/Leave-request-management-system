const Leave = require('../models/Leave');
const User = require('../models/User');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const numberOfDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Check if user has sufficient leave balance
    const user = await User.findById(req.user._id);
    if (user.leaveBalance[leaveType] < numberOfDays) {
      return res.status(400).json({ 
        message: `Insufficient ${leaveType} leave balance` 
      });
    }

    const leave = await Leave.create({
      user: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
      numberOfDays
    });

    res.status(201).json(leave);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's leaves
// @route   GET /api/leaves/my-leaves
// @access  Private
const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all leaves (for admin)
// @route   GET /api/leaves
// @access  Private/Admin
const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update leave status
// @route   PUT /api/leaves/:id
// @access  Private/Admin
const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const leave = await Leave.findById(req.params.id).populate('user');
    
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    if (status === 'approved' && leave.status === 'pending') {
      // Deduct leave balance only when approving
      const user = await User.findById(leave.user._id);
      user.leaveBalance[leave.leaveType] -= leave.numberOfDays;
      await user.save();
    }

    leave.status = status;
    await leave.save();

    res.json(leave);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus
};