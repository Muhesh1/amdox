import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    gender: 'Male',
    dob: '',
    address: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await api.get(`/employees/user/${user.userId}`);
      setEmployee(response.data);
      setFormData({
        firstName: response.data.firstName || '',
        lastName: response.data.lastName || '',
        phone: response.data.phone || '',
        gender: response.data.gender || 'Male',
        dob: response.data.dob || '',
        address: response.data.address || ''
      });
    } catch (err) {
      setError('Failed to load employee profile.');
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
    setUpdating(true);

    // Employee cannot update administrative fields, so we copy them from fetched record
    const payload = {
      ...employee,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      gender: formData.gender,
      dob: formData.dob,
      address: formData.address
    };

    try {
      const response = await api.put(`/employees/${employee.id}`, payload);
      setEmployee(response.data);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setUpdating(false);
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

  if (error && !employee) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-xl-10">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold m-0 text-dark">My Profile</h2>
            <p className="text-muted m-0">View your employment records and manage personal contact details</p>
          </div>
        </div>

        {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
        {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

        <div className="row g-4">
          {/* Profile Card Summary */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm p-4 rounded-4 text-center bg-white">
              <div className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle fs-2 fw-bold mx-auto mb-3" style={{ width: '80px', height: '80px' }}>
                {employee.firstName[0]}{employee.lastName[0]}
              </div>
              <h4 className="fw-bold text-dark m-0">{employee.firstName} {employee.lastName}</h4>
              <p className="text-muted mb-3">{employee.designation || 'Staff Member'}</p>
              
              <span className="badge bg-primary-light text-primary py-2 px-3 fw-semibold mb-4">
                {employee.departmentName || 'No Department'}
              </span>

              <div className="text-start border-top pt-4">
                <div className="mb-2">
                  <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Employee ID</span>
                  <span className="fw-bold text-dark">{employee.employeeCode}</span>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Office Email</span>
                  <span className="fw-bold text-dark">{employee.email}</span>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Joining Date</span>
                  <span className="fw-bold text-dark">{employee.joiningDate || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
              <h5 className="fw-bold text-dark mb-4">Personal Information Form</h5>
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      className="form-control form-control-custom"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      className="form-control form-control-custom"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">Contact Phone</label>
                    <input
                      type="text"
                      name="phone"
                      className="form-control form-control-custom"
                      placeholder="123-456-7890"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">Gender</label>
                    <select
                      name="gender"
                      className="form-select form-control-custom"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">Date of Birth</label>
                    <input
                      type="date"
                      name="dob"
                      className="form-control form-control-custom"
                      value={formData.dob}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label text-secondary fw-semibold">Monthly Salary</label>
                    <input
                      type="text"
                      className="form-control form-control-custom bg-light"
                      value={`$${employee.salary?.toLocaleString() || '0'}`}
                      disabled
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label text-secondary fw-semibold">Home Address</label>
                    <textarea
                      name="address"
                      className="form-control form-control-custom"
                      rows="3"
                      placeholder="Enter home address..."
                      value={formData.address}
                      onChange={handleChange}
                    ></textarea>
                  </div>
                </div>

                <div className="text-end mt-4">
                  <button type="submit" className="btn btn-primary-custom px-4 py-2" disabled={updating}>
                    {updating ? 'Saving Changes...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
