import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clockLoading, setClockLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const historyResponse = await api.get('/attendance');
      setHistory(historyResponse.data);

      const statusResponse = await api.get('/attendance/status');
      setTodayStatus(statusResponse.data);
    } catch (err) {
      setError('Failed to fetch attendance records.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setError('');
    setSuccess('');
    setClockLoading(true);
    try {
      const response = await api.post('/attendance/check-in');
      setTodayStatus(response.data);
      setSuccess('Clocked in successfully today!');
      // Refresh list
      const historyResponse = await api.get('/attendance');
      setHistory(historyResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed.');
    } finally {
      setClockLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setError('');
    setSuccess('');
    setClockLoading(true);
    try {
      const response = await api.post('/attendance/check-out');
      setTodayStatus(response.data);
      setSuccess('Clocked out successfully today.');
      // Refresh list
      const historyResponse = await api.get('/attendance');
      setHistory(historyResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-out failed.');
    } finally {
      setClockLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'PRESENT') return 'bg-success';
    if (status === 'LATE') return 'bg-warning text-dark';
    return 'bg-danger';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">My Attendance Records</h2>
          <p className="text-muted m-0">Log daily working hours and check monthly attendance logs</p>
        </div>
      </div>

      {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
      {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

      {/* Clock Controls */}
      <div className="card border-0 shadow-sm p-4 rounded-4 bg-white mb-5">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h5 className="fw-bold text-dark m-0">Shift Logger</h5>
            <p className="text-secondary m-0 mt-1">Shift timing: 09:00 AM - 05:00 PM</p>
          </div>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            {todayStatus ? (
              <span className="text-secondary fw-semibold">
                Checked in today: <span className="text-primary">{todayStatus.checkIn}</span> 
                {todayStatus.checkOut && <> | Checked out: <span className="text-primary">{todayStatus.checkOut}</span></>}
              </span>
            ) : (
              <span className="text-danger fw-semibold">
                <i className="bi bi-exclamation-circle-fill me-1"></i> Not checked in today
              </span>
            )}
            
            <div className="d-flex gap-2">
              {!todayStatus && (
                <button onClick={handleCheckIn} className="btn btn-primary-custom px-4 py-2" disabled={clockLoading}>
                  {clockLoading ? 'Clocking...' : 'Clock In'}
                </button>
              )}
              {todayStatus && !todayStatus.checkOut && (
                <button onClick={handleCheckOut} className="btn btn-danger px-4 py-2" disabled={clockLoading}>
                  {clockLoading ? 'Clocking...' : 'Clock Out'}
                </button>
              )}
              {todayStatus && todayStatus.checkOut && (
                <button className="btn btn-secondary px-4 py-2" disabled>
                  Completed Today
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <h5 className="fw-bold text-dark mb-3">Attendance History Logs</h5>
      <div className="table-custom-wrapper">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-clock-history fs-1 d-block mb-3"></i>
            No attendance records found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom m-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <span className="fw-bold text-dark">{record.date}</span>
                    </td>
                    <td>
                      <span className="text-primary fw-semibold">{record.checkIn || '-'}</span>
                    </td>
                    <td>
                      <span className="text-primary fw-semibold">{record.checkOut || '-'}</span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(record.status)}`}>{record.status}</span>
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

export default Attendance;
