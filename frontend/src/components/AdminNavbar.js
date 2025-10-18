import React from 'react';
import { Link } from 'react-router-dom';

const AdminNavbar = ({ user, logout }) => {
  return (
    <nav className="navbar" style={{ backgroundColor: '#2c3e50' }}>
      <div className="navbar-content">
        <div className="navbar-brand">
          <span style={{ color: '#e74c3c' }}>⚙️</span> Admin Panel
        </div>
        <ul className="navbar-nav">
          <li><Link to="/admin/dashboard">Dashboard</Link></li>
          <li><Link to="/admin/employees">Employees</Link></li>
          <li><Link to="/admin/leaves">Leaves</Link></li>
        </ul>
        <div className="navbar-user">
          <span>Admin: {user.name}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;