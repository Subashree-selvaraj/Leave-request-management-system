const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminProtect } = require('../middleware/adminMiddleware');

const router = express.Router();

// All routes are protected and require admin role
router.use(protect, adminProtect);

router.get('/dashboard', getDashboardStats);
router.get('/employees', getAllEmployees);
router.post('/employees', createEmployee);
router.put('/employees/:id', updateEmployee);
router.delete('/employees/:id', deleteEmployee);
router.get('/leaves', getAllLeaves);
router.get('/leaves/pending/count', getPendingLeavesCount);
router.get('/leaves/:id', getLeaveById);
router.put('/leaves/:id/status', updateLeaveStatus);
router.get('/employees/:id/leave-balance', getEmployeeLeaveBalance);

module.exports = router;