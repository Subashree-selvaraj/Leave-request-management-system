import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const AdminLeaves = ({ user }) => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    leaveType: 'all',
    search: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });
  const [statusCounts, setStatusCounts] = useState({});
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchLeaves();
  }, [filters, pagination.currentPage]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        status: filters.status,
        leaveType: filters.leaveType,
        search: filters.search,
        page: pagination.currentPage,
        limit: 20
      });

      const res = await api.get(`/admin/leaves?${params}`);
      setLeaves(res.data.leaves);
      setPagination({
        currentPage: res.data.currentPage,
        totalPages: res.data.totalPages,
        total: res.data.total
      });
      setStatusCounts(res.data.statusCounts);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleStatusUpdate = async (leaveId, status) => {
    try {
      setActionLoading(leaveId);
      const adminComment = prompt(`Enter comment for ${status} action (optional):`);
      
      const res = await api.put(`/admin/leaves/${leaveId}/status`, {
        status,
        adminComment: adminComment || ''
      });

      alert(res.data.message);
      fetchLeaves(); // Refresh the list
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating leave status');
    } finally {
      setActionLoading(null);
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

  const getDaysDifference = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Leave Applications</h1>
          <p>Manage and review all employee leave requests</p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="filter-section">
          <h3>Filters</h3>
          <div className="filter-grid">
            <div>
              <label>Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="form-control"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label>Leave Type</label>
              <select
                value={filters.leaveType}
                onChange={(e) => handleFilterChange('leaveType', e.target.value)}
                className="form-control"
              >
                <option value="all">All Types</option>
                <option value="casual">Casual Leave</option>
                <option value="medical">Medical Leave</option>
                <option value="earned">Earned Leave</option>
              </select>
            </div>
            <div>
              <label>Search Employee</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="form-control"
                placeholder="Name, Email, or Employee ID"
              />
            </div>
            <div>
              <button 
                onClick={fetchLeaves}
                className="btn btn-primary"
                style={{ marginTop: '1.5rem' }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Status Summary */}
      <div className="admin-stats-grid">
        <div className="admin-card">
          <div className="label">Total Leaves</div>
          <div className="stat">{pagination.total}</div>
        </div>
        <div className="admin-card warning">
          <div className="label">Pending Approval</div>
          <div className="stat">{statusCounts.pending || 0}</div>
        </div>
        <div className="admin-card success">
          <div className="label">Approved</div>
          <div className="stat">{statusCounts.approved || 0}</div>
        </div>
        <div className="admin-card">
          <div className="label">Rejected</div>
          <div className="stat">{statusCounts.rejected || 0}</div>
        </div>
      </div>

      {/* Leaves Table */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>Loading leaves...</h3>
          </div>
        ) : leaves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>No leave applications found</h3>
            <p>Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Dates</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Applied On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave._id}>
                      <td>
                        <div>
                          <strong>{leave.user.name}</strong>
                          <br />
                          <small>
                            {leave.user.employeeId} | {leave.user.department}
                          </small>
                          <br />
                          <small style={{ color: '#666' }}>{leave.user.email}</small>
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
                      <td>
                        <strong>{leave.numberOfDays}</strong> day{leave.numberOfDays !== 1 ? 's' : ''}
                      </td>
                      <td>
                        <div>
                          <div>{formatDate(leave.startDate)}</div>
                          <div>to</div>
                          <div>{formatDate(leave.endDate)}</div>
                        </div>
                      </td>
                      <td>
                        <div style={{ maxWidth: '200px' }}>
                          {leave.reason}
                        </div>
                        {leave.adminComment && (
                          <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f5f5f5', borderRadius: '4px' }}>
                            <small>
                              <strong>Admin Note:</strong> {leave.adminComment}
                            </small>
                          </div>
                        )}
                      </td>
                      <td>{getStatusBadge(leave.status)}</td>
                      <td>{formatDate(leave.createdAt)}</td>
                      <td>
                        {leave.status === 'pending' ? (
                          <div className="table-actions">
                            <button
                              onClick={() => handleStatusUpdate(leave._id, 'approved')}
                              className="btn btn-success btn-sm"
                              disabled={actionLoading === leave._id}
                            >
                              {actionLoading === leave._id ? '...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(leave._id, 'rejected')}
                              className="btn btn-danger btn-sm"
                              disabled={actionLoading === leave._id}
                            >
                              {actionLoading === leave._id ? '...' : 'Reject'}
                            </button>
                          </div>
                        ) : (
                          <small>
                            Processed by: {leave.processedBy?.name || 'System'}<br />
                            on {leave.processedAt ? formatDate(leave.processedAt) : 'N/A'}
                          </small>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <div>
                  Showing page {pagination.currentPage} of {pagination.totalPages} 
                  ({pagination.total} total records)
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                    disabled={pagination.currentPage === 1}
                    className="btn btn-primary btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="btn btn-primary btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminLeaves;