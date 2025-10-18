const express = require('express');
const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .post(protect, applyLeave)
  .get(protect, getAllLeaves);

router.get('/my-leaves', protect, getMyLeaves);
router.put('/:id', protect, updateLeaveStatus);

module.exports = router;