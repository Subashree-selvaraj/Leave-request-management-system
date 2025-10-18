import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const LeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'pending',
    department: 'all'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1
  });

  useEffect(() => {
    fetchLeaves();
  }, [filters, pagination.currentPage]);

  const fetchLeaves = async () => {
    try {
      const params = new URLSearchParams({
        ...filters,
        page: pagination.currentPage,
        limit: '10'
      }).toString();

      const res = await api.get(`/admin/leaves?${params}`);
      setLeaves(res.data.leaves);
      setPagination({
        currentPage: res.data.currentPage,
        totalPages: res.data.totalPages
      });
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (leaveId, status, comment = '') => {
    try {
      await api.put(`/admin/leaves/${leaveId}/status`, {
        status,
        adminComment: comment
      });
      
      // Refresh the list
      fetchLeaves();
      
      alert(`Leave ${status} successfully!`);
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating leave status');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  if (loading) return <div className="container">Loading leave applications...</div>;

  return (
    <div className="container">
      <div className="card">
        <h1>Leave Approvals</h1>
        
        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ minWidth: '200px' }}>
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
            </select>
          </div>
          
          <div className="form-group" style={{ minWidth: '200px' }}>
            <label>Department</label>
            <select
              value={filters.department}
              onChange={(e) => handleFilterChange('department', e.target.value)}
              className="form-control"
            >
              <option value="all">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
            </select>
          </div>
        </div>

        {leaves.length === 0 ? (
          <p>No leave applications found.</p>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(leave => (
                  <tr key={leave._id}>
                    <td>
                      <div>
                        <strong>{leave.userData?.name}</strong>
                        <br />
                        <small>{leave.userData?.employeeId}</small>
                      </div>
                    </td>
                    <td>{leave.userData?.department}</td>
                    <td>{leave.leaveType.charAt(0).toUpperCase() + leave.leaveType.slice(1)}</td>
                    <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td>{leave.numberOfDays}</td>
                    <td title={leave.reason}>
                      {leave.reason.length > 50 ? leave.reason.substring(0, 50) + '...' : leave.reason}
                    </td>
                    <td className={`status-${leave.status}`}>
                      {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                    </td>
                    <td>{new Date(leave.createdAt).toLocaleDateString()}</td>
                    <td>
                      {leave.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                          <button
                            onClick={() => {
                              const comment = prompt('Add optional comment for approval:');
                              handleStatusUpdate(leave._id, 'approved', comment);
                            }}
                            className="btn btn-success"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              const comment = prompt('Reason for rejection:');
                              if (comment) {
                                handleStatusUpdate(leave._id, 'rejected', comment);
                              }
                            }}
                            className="btn btn-danger"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {leave.status !== 'pending' && leave.adminComment && (
                        <small title={leave.adminComment}>
                          Comment: {leave.adminComment.substring(0, 30)}...
                        </small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                  disabled={pagination.currentPage === 1}
                  className="btn btn-primary"
                >
                  Previous
                </button>
                <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="btn btn-primary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LeaveApprovals;