import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const LeaveRequest = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    leaveType: 'CASUAL',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaveHistory();
  }, []);

  const fetchLeaveHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/leaves');
      setHistory(response.data);
    } catch (err) {
      setError('Failed to fetch leave request history.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('Start date cannot be after end date.');
      setSubmitting(false);
      return;
    }

    try {
      await api.post('/leaves', formData);
      setSuccess('Leave request submitted successfully for approval.');
      setFormData({
        leaveType: 'CASUAL',
        startDate: '',
        endDate: '',
        reason: ''
      });
      fetchLeaveHistory();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'APPROVED') return 'bg-success';
    if (status === 'REJECTED') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Leave Management</h2>
          <p className="text-muted m-0">Apply for leaves and view approval histories</p>
        </div>
      </div>

      {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
      {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

      <div className="row g-4">
        {/* Leave Application Form */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
            <h5 className="fw-bold text-dark mb-4">Request Leave</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-secondary fw-semibold">Leave Type</label>
                <select
                  name="leaveType"
                  className="form-select form-control-custom"
                  value={formData.leaveType}
                  onChange={handleChange}
                >
                  <option value="CASUAL">Casual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="MATERNITY">Maternity Leave</option>
                  <option value="PATERNITY">Paternity Leave</option>
                  <option value="UNPAID">Unpaid Leave</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label text-secondary fw-semibold">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  className="form-control form-control-custom"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label text-secondary fw-semibold">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  className="form-control form-control-custom"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label text-secondary fw-semibold">Reason for Absence</label>
                <textarea
                  name="reason"
                  className="form-control form-control-custom"
                  rows="3"
                  placeholder="Explain brief details..."
                  value={formData.reason}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary-custom w-100 py-2" disabled={submitting}>
                {submitting ? 'Submitting request...' : 'Apply Leave'}
              </button>
            </form>
          </div>
        </div>

        {/* History Table */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white h-100">
            <h5 className="fw-bold text-dark mb-4">Leave Application History</h5>
            
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-calendar2-plus fs-1 d-block mb-3"></i>
                No leave requests filed yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-custom m-0">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Dates</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((leave) => (
                      <tr key={leave.id}>
                        <td>
                          <span className="fw-bold text-dark">{leave.leaveType}</span>
                        </td>
                        <td>
                          <span className="text-secondary fw-semibold">{leave.startDate} to {leave.endDate}</span>
                        </td>
                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                          {leave.reason}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(leave.status)}`}>{leave.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequest;
