import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const EmployeeDashboard = () => {
  const [stats, setStats] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clockLoading, setClockLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const statsResponse = await api.get('/dashboard/stats');
      setStats(statsResponse.data);

      const statusResponse = await api.get('/attendance/status');
      setTodayAttendance(statusResponse.data);
    } catch (err) {
      setError('Failed to fetch dashboard data.');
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
      setTodayAttendance(response.data);
      setSuccess('Successfully checked in today!');
      // Refresh statistics
      const statsResponse = await api.get('/dashboard/stats');
      setStats(statsResponse.data);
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
      setTodayAttendance(response.data);
      setSuccess('Successfully checked out today! Have a great evening.');
      // Refresh statistics
      const statsResponse = await api.get('/dashboard/stats');
      setStats(statsResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-out failed.');
    } finally {
      setClockLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return <div className="alert alert-danger">{error}</div>;
  }

  const profile = stats?.employeeProfile || {};

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Employee Portal</h2>
          <p className="text-muted m-0">Welcome back, {profile.firstName || 'User'}! Track your schedules and approvals</p>
        </div>
      </div>

      {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
      {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

      <div className="row g-4 mb-4">
        {/* Attendance Clock Card */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm p-4 rounded-4 h-100 bg-white">
            <div className="row align-items-center h-100">
              <div className="col-12 col-md-7">
                <h5 className="fw-bold text-dark mb-2">Daily Attendance Logs</h5>
                <p className="text-secondary mb-4">Clock in when starting work and clock out at shift completion.</p>
                
                {todayAttendance ? (
                  <div className="d-flex flex-column gap-2 mb-3">
                    <div className="d-flex align-items-center text-success fw-semibold">
                      <i className="bi bi-check-circle-fill me-2 fs-5"></i> Today Checked In at {todayAttendance.checkIn}
                    </div>
                    {todayAttendance.checkOut ? (
                      <div className="d-flex align-items-center text-primary fw-semibold">
                        <i className="bi bi-check-circle-fill me-2 fs-5"></i> Today Checked Out at {todayAttendance.checkOut}
                      </div>
                    ) : (
                      <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                        Don't forget to check out before leaving.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-danger fw-semibold mb-3">
                    <i className="bi bi-x-circle-fill me-2 fs-5"></i> You haven't checked in today yet.
                  </div>
                )}

                <div className="d-flex gap-2">
                  {!todayAttendance && (
                    <button 
                      onClick={handleCheckIn} 
                      className="btn btn-primary-custom px-4 py-2" 
                      disabled={clockLoading}
                    >
                      {clockLoading ? 'Processing...' : 'Clock In'}
                    </button>
                  )}
                  {todayAttendance && !todayAttendance.checkOut && (
                    <button 
                      onClick={handleCheckOut} 
                      className="btn btn-danger px-4 py-2" 
                      disabled={clockLoading}
                    >
                      {clockLoading ? 'Processing...' : 'Clock Out'}
                    </button>
                  )}
                  {todayAttendance && todayAttendance.checkOut && (
                    <button className="btn btn-secondary px-4 py-2" disabled>
                      Shift Completed
                    </button>
                  )}
                </div>
              </div>
              <div className="col-12 col-md-5 d-none d-md-flex justify-content-center">
                <div className="text-center bg-light p-4 rounded-4 border w-100">
                  <div className="text-secondary fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>TODAY'S DATE</div>
                  <h3 className="fw-bold text-dark m-0">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h3>
                  <div className="text-primary mt-2 fw-medium" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-clock-fill"></i> Shift: 9:00 AM - 5:00 PM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Quick view */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm p-4 rounded-4 h-100 bg-white">
            <h5 className="fw-bold text-dark mb-3">Employment Details</h5>
            <div className="d-flex align-items-center mb-3">
              <div className="d-flex align-items-center justify-content-center bg-primary-light text-primary rounded-circle fs-4 fw-bold me-3" style={{ width: '48px', height: '48px' }}>
                {profile.firstName?.[0]}{profile.lastName?.[0]}
              </div>
              <div>
                <h6 className="fw-bold text-dark m-0">{profile.firstName} {profile.lastName}</h6>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>{profile.designation || 'Staff'}</span>
              </div>
            </div>
            <div className="d-flex flex-column gap-2 pt-2 border-top">
              <div className="d-flex justify-content-between" style={{ fontSize: '0.9rem' }}>
                <span className="text-secondary">Employee Code:</span>
                <span className="fw-semibold text-dark">{profile.employeeCode}</span>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: '0.9rem' }}>
                <span className="text-secondary">Department:</span>
                <span className="fw-semibold text-dark">{profile.departmentName || 'Not Assigned'}</span>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: '0.9rem' }}>
                <span className="text-secondary">Joining Date:</span>
                <span className="fw-semibold text-dark">{profile.joiningDate || '-'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <h5 className="fw-bold text-dark mb-3 mt-5">My Metrics Summary</h5>
      <div className="row g-4">
        {/* Attendance Summary */}
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white h-100">
            <h6 className="fw-bold text-dark mb-4">
              <i className="bi bi-clock-history text-primary me-2"></i> Attendance Summary
            </h6>
            <div className="row g-3 text-center">
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Present</span>
                  <h3 className="fw-bold text-success m-0">{stats.presentCount || 0}</h3>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Late Checkin</span>
                  <h3 className="fw-bold text-warning m-0">{stats.lateCount || 0}</h3>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Absent</span>
                  <h3 className="fw-bold text-danger m-0">{stats.absentCount || 0}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Leaves Summary */}
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white h-100">
            <h6 className="fw-bold text-dark mb-4">
              <i className="bi bi-calendar-check text-primary me-2"></i> Leaves Summary
            </h6>
            <div className="row g-3 text-center">
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Pending</span>
                  <h3 className="fw-bold text-warning m-0">{stats.personalPendingLeaves || 0}</h3>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Approved</span>
                  <h3 className="fw-bold text-success m-0">{stats.personalApprovedLeaves || 0}</h3>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-light p-3 rounded-3 border">
                  <span className="text-muted text-uppercase d-block mb-1" style={{ fontSize: '0.75rem' }}>Rejected</span>
                  <h3 className="fw-bold text-danger m-0">{stats.personalRejectedLeaves || 0}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
