import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        setError('Failed to fetch dashboard stats.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Administrative Dashboard</h2>
          <p className="text-muted m-0">Overview of NexusHR operations, employees, and logistics</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-5">
        <div className="col-12 col-md-6 col-lg-3">
          <div className="metric-card border-start border-4 border-primary">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.8rem' }}>Total Employees</span>
                <h2 className="fw-bold text-dark mt-2 mb-0">{stats.totalEmployees || 0}</h2>
              </div>
              <div className="icon-wrapper bg-primary-light text-primary">
                <i className="bi bi-people-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="metric-card border-start border-4 border-info">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.8rem' }}>Total Departments</span>
                <h2 className="fw-bold text-dark mt-2 mb-0">{stats.totalDepartments || 0}</h2>
              </div>
              <div className="icon-wrapper bg-info-light text-info" style={{ backgroundColor: '#ecfeff', color: '#0891b2' }}>
                <i className="bi bi-building"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="metric-card border-start border-4 border-warning">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.8rem' }}>Pending Leaves</span>
                <h2 className="fw-bold text-dark mt-2 mb-0">{stats.pendingLeaves || 0}</h2>
              </div>
              <div className="icon-wrapper bg-warning-light text-warning">
                <i className="bi bi-calendar-range"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="metric-card border-start border-4 border-success">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.8rem' }}>Approved Leaves</span>
                <h2 className="fw-bold text-dark mt-2 mb-0">{stats.approvedLeaves || 0}</h2>
              </div>
              <div className="icon-wrapper bg-success-light text-success">
                <i className="bi bi-calendar-check-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Department Breakdowns */}
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm p-4 rounded-4 h-100">
            <h5 className="fw-bold text-dark mb-4">Department Wise Employee Count</h5>
            {stats.departmentWiseEmployeeCount && Object.keys(stats.departmentWiseEmployeeCount).length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {Object.entries(stats.departmentWiseEmployeeCount).map(([dept, count]) => {
                  const percent = stats.totalEmployees > 0 ? (count / stats.totalEmployees) * 100 : 0;
                  return (
                    <div key={dept}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold text-secondary">{dept}</span>
                        <span className="badge bg-secondary rounded-pill">{count} {count === 1 ? 'employee' : 'employees'}</span>
                      </div>
                      <div className="progress" style={{ height: '8px', borderRadius: '4px' }}>
                        <div 
                          className="progress-bar bg-primary" 
                          role="progressbar" 
                          style={{ width: `${percent}%`, borderRadius: '4px' }}
                          aria-valuenow={percent}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-muted py-4">No data available</div>
            )}
          </div>
        </div>

        {/* Leave Type Distribution */}
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm p-4 rounded-4 h-100">
            <h5 className="fw-bold text-dark mb-4">Leave Requests Distribution</h5>
            {stats.leaveTypeDistribution && Object.keys(stats.leaveTypeDistribution).length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {Object.entries(stats.leaveTypeDistribution).map(([type, count]) => {
                  const percent = stats.totalLeaveRequests > 0 ? (count / stats.totalLeaveRequests) * 100 : 0;
                  return (
                    <div key={type}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold text-secondary">{type}</span>
                        <span className="badge bg-dark rounded-pill">{count} requests</span>
                      </div>
                      <div className="progress" style={{ height: '8px', borderRadius: '4px' }}>
                        <div 
                          className="progress-bar bg-info" 
                          role="progressbar" 
                          style={{ width: `${percent}%`, borderRadius: '4px', backgroundColor: '#06b6d4' }}
                          aria-valuenow={percent}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-muted py-4">No leave requests logged yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
