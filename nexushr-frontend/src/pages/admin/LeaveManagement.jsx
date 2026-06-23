import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await api.get('/leaves');
      setLeaves(response.data);
    } catch (err) {
      setError('Failed to fetch leave requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setError('');
    setSuccess('');
    try {
      await api.put(`/leaves/${id}/status?status=${status}`);
      setSuccess(`Leave request has been ${status.toLowerCase()} successfully.`);
      fetchLeaves();
    } catch (err) {
      setError('Failed to update leave status.');
    }
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'APPROVED') return 'bg-success';
    if (status === 'REJECTED') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Leave Management</h2>
          <p className="text-muted m-0">Review, approve, or reject employee leave applications</p>
        </div>
      </div>

      {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
      {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

      <div className="table-custom-wrapper">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : leaves.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-calendar-x fs-1 d-block mb-3"></i>
            No leave requests logged in the system.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom m-0">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td>
                      <div className="fw-bold text-dark">{leave.employeeName}</div>
                      <span className="text-muted" style={{ fontSize: '0.8rem' }}>{leave.employeeCode}</span>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">{leave.leaveType}</span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{leave.startDate} to {leave.endDate}</div>
                    </td>
                    <td>
                      <div className="text-truncate" style={{ maxWidth: '250px' }} title={leave.reason}>
                        {leave.reason || <span className="text-muted">No reason provided</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(leave.status)}`}>{leave.status}</span>
                    </td>
                    <td className="text-end">
                      {leave.status === 'PENDING' ? (
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            onClick={() => handleUpdateStatus(leave.id, 'APPROVED')}
                            className="btn btn-sm btn-success d-flex align-items-center"
                          >
                            <i className="bi bi-check-lg me-1"></i> Approve
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(leave.id, 'REJECTED')}
                            className="btn btn-sm btn-danger d-flex align-items-center"
                          >
                            <i className="bi bi-x-lg me-1"></i> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>Decided</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveManagement;
