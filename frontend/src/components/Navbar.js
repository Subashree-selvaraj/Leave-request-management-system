import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, logout, isAdmin }) => {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">Leave Management System</div>
        <ul className="navbar-nav">
          {isAdmin ? (
            // Admin Navigation
            <>
              <li><Link to="/admin/dashboard">Dashboard</Link></li>
              <li><Link to="/admin/leave-approvals">Leave Approvals</Link></li>
              <li><Link to="/admin/users">User Management</Link></li>
              <li><Link to="/admin/reports">Reports</Link></li>
            </>
          ) : (
            // Employee Navigation
            <>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/apply-leave">Apply Leave</Link></li>
              <li><Link to="/leave-history">Leave History</Link></li>
            </>
          )}
        </ul>
        <div className="navbar-user">
          <span>Welcome, {user.name} {isAdmin && '(Admin)'}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;