const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/', (req, res) => {
  res.json({ message: 'Leave Management System API' });
});

// Create default admin user if doesn't exist
const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@company.com' });
    
    if (!adminExists) {
      await User.create({
        name: 'System Administrator',
        email: 'admin@company.com',
        password: 'admin123',
        role: 'admin',
        department: 'Administration'
      });
      console.log('Default admin user created: admin@company.com / admin123');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};

createDefaultAdmin();

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));