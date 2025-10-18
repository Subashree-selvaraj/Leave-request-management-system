import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const LeaveApplication = ({ user }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { leaveType, startDate, endDate, reason } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const calculateDays = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      return days > 0 ? days : 0;
    }
    return 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const days = calculateDays();
    if (days <= 0) {
      setError('End date must be after start date');
      setLoading(false);
      return;
    }

    if (user.leaveBalance[leaveType] < days) {
      setError(`Insufficient ${leaveType} leave balance`);
      setLoading(false);
      return;
    }

    try {
      await api.post('/leaves', formData);
      setMessage('Leave application submitted successfully!');
      setFormData({
        leaveType: 'casual',
        startDate: '',
        endDate: '',
        reason: ''
      });
      setTimeout(() => navigate('/leave-history'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Apply for Leave</h1>
        
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Leave Type</label>
            <select
              name="leaveType"
              value={leaveType}
              onChange={onChange}
              className="form-control"
              required
            >
              <option value="casual">Casual Leave</option>
              <option value="medical">Medical Leave</option>
            </select>
          </div>

          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={startDate}
              onChange={onChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={endDate}
              onChange={onChange}
              className="form-control"
              required
            />
          </div>

          {startDate && endDate && (
            <div className="form-group">
              <label>Number of Days: {calculateDays()}</label>
            </div>
          )}

          <div className="form-group">
            <label>Reason</label>
            <textarea
              name="reason"
              value={reason}
              onChange={onChange}
              className="form-control"
              rows="4"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Apply for Leave'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LeaveApplication;