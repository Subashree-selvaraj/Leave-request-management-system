import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, leavesRes, pendingRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/leaves?limit=5'),
        api.get('/admin/leaves/pending/count')
      ]);
      
      setStats(statsRes.data);
      setRecentLeaves(leavesRes.data.leaves);
      setPendingCount(pendingRes.data.count);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      approved: 'status-approved',
      rejected: 'status-rejected',
      cancelled: 'status-cancelled'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>Loading Dashboard...</h3>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome back, {user.name}</p>
        </div>
        <div className="quick-actions">
          <Link to="/admin/employees" className="btn btn-primary">
            Manage Employees
          </Link>
          <Link to="/admin/leaves" className="btn btn-success">
            View All Leaves
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="leave-balance-cards">
        <div className="balance-card" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h3>Total Employees</h3>
          <div className="days">{stats?.totalEmployees}</div>
          <p>Active Staff</p>
        </div>
        <div className="balance-card" style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
          <h3>Total Leaves</h3>
          <div className="days">{stats?.totalLeaves}</div>
          <p>All Applications</p>
        </div>
        <div className="balance-card" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h3>Pending Leaves</h3>
          <div className="days" style={{ color: pendingCount > 0 ? '#ff6b6b' : 'inherit' }}>
            {pendingCount}
          </div>
          <p>Awaiting Approval</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Recent Leaves */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Recent Leave Applications</h2>
            <Link to="/admin/leaves" className="btn btn-primary">View All</Link>
          </div>
          
          {recentLeaves.length === 0 ? (
            <p>No leave applications found.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeaves.map((leave) => (
                    <tr key={leave._id}>
                      <td>
                        <div>
                          <strong>{leave.user.name}</strong>
                          <br />
                          <small>{leave.user.employeeId} - {leave.user.department}</small>
                        </div>
                      </td>
                      <td>
                        <span style={{ 
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          backgroundColor: leave.leaveType === 'casual' ? '#e3f2fd' : 
                                         leave.leaveType === 'medical' ? '#ffebee' : '#e8f5e8',
                          color: leave.leaveType === 'casual' ? '#1976d2' : 
                                leave.leaveType === 'medical' ? '#c62828' : '#2e7d32'
                        }}>
                          {leave.leaveType.charAt(0).toUpperCase() + leave.leaveType.slice(1)}
                        </span>
                      </td>
                      <td>{leave.numberOfDays} days</td>
                      <td>{getStatusBadge(leave.status)}</td>
                      <td>{formatDate(leave.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link to="/admin/employees/new" className="btn btn-primary">
              Add New Employee
            </Link>
            <Link to="/admin/leaves?status=pending" className="btn btn-success">
              {pendingCount > 0 ? (
                <>
                  Review Pending Leaves 
                  <span style={{ 
                    marginLeft: '0.5rem',
                    background: '#e74c3c',
                    color: 'white',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem'
                  }}>
                    {pendingCount}
                  </span>
                </>
              ) : (
                'Review Pending Leaves'
              )}
            </Link>
            <Link to="/admin/employees" className="btn btn-primary">
              Employee Management
            </Link>
            <Link to="/admin/leaves" className="btn btn-success">
              All Leave Records
            </Link>
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
            <h3>System Info</h3>
            <div style={{ lineHeight: '2' }}>
              <p><strong>Admin:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Last Login:</strong> {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;