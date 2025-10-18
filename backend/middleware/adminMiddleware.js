const User = require('../models/User');

const adminProtect = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const user = await User.findById(req.user._id);
    
    if (user && user.role === 'admin' && user.isActive) {
      next();
    } else {
      res.status(403).json({ message: 'Admin access required' });
    }
  } catch (error) {
    res.status(401).json({ message: 'Not authorized' });
  }
};

module.exports = { adminProtect };