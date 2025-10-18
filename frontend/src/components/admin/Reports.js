import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    department: 'all'
  });

  useEffect(() => {
    // Set default date range to current month
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setFilters(prev => ({
      ...prev,
      startDate: firstDay.toISOString().split('T')[0],
      endDate: lastDay.toISOString().split('T')[0]
    }));
  }, []);

  useEffect(() => {
    if (filters.startDate && filters.endDate) {
      fetchReports();
    }
  }, [filters]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await api.get(`/admin/reports?${params}`);
      setReports(res.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const exportToCSV = () => {
    const headers = ['Department', 'Leave Type', 'Status', 'Count', 'Total Days'];
    const csvData = reports.map(report => [
      report._id.department,
      report._id.leaveType,
      report._id.status,
      report.count,
      report.totalDays
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave-reports-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1>Leave Reports & Analytics</h1>
          <button onClick={exportToCSV} className="btn btn-primary">
            Export to CSV
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="form-control"
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="form-control"
            />
          </div>
          <div className="form-group">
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

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <p>No report data available for the selected period.</p>
        ) : (
          <>
            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ background: '#e3f2fd', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <h3 style={{ color: '#1976d2' }}>
                  {reports.reduce((sum, report) => sum + report.count, 0)}
                </h3>
                <p>Total Leave Applications</p>
              </div>
              <div style={{ background: '#e8f5e8', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <h3 style={{ color: '#2e7d32' }}>
                  {reports
                    .filter(report => report._id.status === 'approved')
                    .reduce((sum, report) => sum + report.count, 0)}
                </h3>
                <p>Approved Leaves</p>
              </div>
              <div style={{ background: '#ffebee', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <h3 style={{ color: '#c62828' }}>
                  {reports
                    .filter(report => report._id.status === 'rejected')
                    .reduce((sum, report) => sum + report.count, 0)}
                </h3>
                <p>Rejected Leaves</p>
              </div>
              <div style={{ background: '#fff3e0', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <h3 style={{ color: '#ef6c00' }}>
                  {reports.reduce((sum, report) => sum + report.totalDays, 0)}
                </h3>
                <p>Total Leave Days</p>
              </div>
            </div>

            {/* Detailed Report */}
            <table className="table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Leave Type</th>
                  <th>Status</th>
                  <th>Number of Applications</th>
                  <th>Total Days</th>
                  <th>Average Duration</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report, index) => (
                  <tr key={index}>
                    <td>{report._id.department}</td>
                    <td>{report._id.leaveType?.charAt(0).toUpperCase() + report._id.leaveType?.slice(1) || 'N/A'}</td>
                    <td className={`status-${report._id.status}`}>
                      {report._id.status?.charAt(0).toUpperCase() + report._id.status?.slice(1) || 'N/A'}
                    </td>
                    <td>{report.count}</td>
                    <td>{report.totalDays}</td>
                    <td>{(report.totalDays / report.count).toFixed(1)} days</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Department Summary */}
            <div className="card" style={{ marginTop: '2rem' }}>
              <h3>Department Summary</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Total Applications</th>
                    <th>Approved</th>
                    <th>Rejected</th>
                    <th>Pending</th>
                    <th>Approval Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from(new Set(reports.map(r => r._id.department))).map(dept => {
                    const deptReports = reports.filter(r => r._id.department === dept);
                    const total = deptReports.reduce((sum, r) => sum + r.count, 0);
                    const approved = deptReports
                      .filter(r => r._id.status === 'approved')
                      .reduce((sum, r) => sum + r.count, 0);
                    const rejected = deptReports
                      .filter(r => r._id.status === 'rejected')
                      .reduce((sum, r) => sum + r.count, 0);
                    const pending = deptReports
                      .filter(r => r._id.status === 'pending')
                      .reduce((sum, r) => sum + r.count, 0);

                    return (
                      <tr key={dept}>
                        <td>{dept}</td>
                        <td>{total}</td>
                        <td>{approved}</td>
                        <td>{rejected}</td>
                        <td>{pending}</td>
                        <td>{total > 0 ? ((approved / total) * 100).toFixed(1) + '%' : '0%'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;