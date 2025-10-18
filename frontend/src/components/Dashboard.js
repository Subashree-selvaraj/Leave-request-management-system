import React from 'react';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
      </div>

      <div className="leave-balance-cards">
        <div className="balance-card">
          <h3>Casual Leave Balance</h3>
          <div className="days">{user.leaveBalance.casual}</div>
          <p>Days Available</p>
        </div>
        <div className="balance-card">
          <h3>Medical Leave Balance</h3>
          <div className="days">{user.leaveBalance.medical}</div>
          <p>Days Available</p>
        </div>
      </div>

      <div className="card">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <Link to="/apply-leave" className="btn btn-primary">
            Apply for Leave
          </Link>
          <Link to="/leave-history" className="btn btn-success">
            View Leave History
          </Link>
        </div>
      </div>

      <div className="card">
        <h2>Leave Policy</h2>
        <ul style={{ lineHeight: '2', marginLeft: '2rem' }}>
          <li>Casual Leave: 12 days per year</li>
          <li>Medical Leave: 12 days per year</li>
          <li>Leave applications require approval</li>
          <li>Apply at least 2 days in advance for planned leaves</li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;