import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    id: '',
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '',
    designation: '',
    salary: '',
    joiningDate: '',
    address: '',
    departmentId: '',
    password: '',
    role: 'EMPLOYEE'
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (err) {
      setError('Failed to fetch employees list.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (err) {
      setError('Failed to fetch departments dropdown.');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    if (!searchQuery.trim()) {
      fetchEmployees();
      return;
    }
    setLoading(true);
    try {
      const response = await api.get(`/employees/search?keyword=${searchQuery}`);
      setEmployees(response.data);
    } catch (err) {
      setError('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEdit(false);
    setFormData({
      id: '',
      employeeCode: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      gender: 'Male',
      dob: '',
      designation: '',
      salary: '',
      joiningDate: '',
      address: '',
      departmentId: departments[0]?.id || '',
      password: '',
      role: 'EMPLOYEE'
    });
    setShowFormModal(true);
  };

  const handleOpenEditModal = (emp) => {
    setIsEdit(true);
    setFormData({
      id: emp.id,
      employeeCode: emp.employeeCode || '',
      firstName: emp.firstName || '',
      lastName: emp.lastName || '',
      email: emp.email || '',
      phone: emp.phone || '',
      gender: emp.gender || 'Male',
      dob: emp.dob || '',
      designation: emp.designation || '',
      salary: emp.salary || '',
      joiningDate: emp.joiningDate || '',
      address: emp.address || '',
      departmentId: emp.departmentId || '',
      password: '',
      role: emp.role || 'EMPLOYEE'
    });
    setShowFormModal(true);
  };

  const handleOpenViewModal = (emp) => {
    setSelectedEmployee(emp);
    setShowViewModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = { ...formData };
    if (!payload.departmentId) {
      payload.departmentId = null;
    }
    if (isEdit && !payload.password) {
      delete payload.password; // Do not send empty password on update
    }

    try {
      if (isEdit) {
        await api.put(`/employees/${payload.id}`, payload);
        setSuccess('Employee updated successfully!');
      } else {
        await api.post('/employees', payload);
        setSuccess('Employee registered successfully!');
      }
      setShowFormModal(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save employee.');
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee? This will delete the user account too.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/employees/${id}`);
      setSuccess('Employee deleted successfully.');
      fetchEmployees();
    } catch (err) {
      setError('Failed to delete employee.');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold m-0 text-dark">Employee Management</h2>
          <p className="text-muted m-0">Directory of corporate employees, onboarding, and logs</p>
        </div>
        <button onClick={handleOpenAddModal} className="btn btn-primary-custom d-flex align-items-center">
          <i className="bi bi-person-plus-fill me-2"></i> Onboard Employee
        </button>
      </div>

      {success && <div className="alert alert-success alert-dismissible fade show">{success}</div>}
      {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

      {/* Search Bar */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <form onSubmit={handleSearch} className="row g-3">
          <div className="col-12 col-md-9 col-lg-10">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0 form-control-custom"
                placeholder="Search by Employee Code, Name, Designation, or Department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-md-3 col-lg-2">
            <button type="submit" className="btn btn-primary-custom w-100">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Employees Table */}
      <div className="table-custom-wrapper">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-people fs-1 d-block mb-3"></i>
            No employees found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom m-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <span className="fw-semibold text-primary">{emp.employeeCode}</span>
                    </td>
                    <td>
                      <div className="fw-bold">{emp.firstName} {emp.lastName}</div>
                    </td>
                    <td>{emp.email}</td>
                    <td>
                      <span className="badge bg-light text-dark border">{emp.departmentName || 'Not Assigned'}</span>
                    </td>
                    <td>{emp.designation || '-'}</td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <button onClick={() => handleOpenViewModal(emp)} className="btn btn-sm btn-light border" title="View details">
                          <i className="bi bi-eye text-primary"></i>
                        </button>
                        <button onClick={() => handleOpenEditModal(emp)} className="btn btn-sm btn-light border" title="Edit">
                          <i className="bi bi-pencil-square text-warning"></i>
                        </button>
                        <button onClick={() => handleDeleteEmployee(emp.id)} className="btn btn-sm btn-light border" title="Delete">
                          <i className="bi bi-trash text-danger"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showFormModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', overflowY: 'auto' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom-0 pb-0">
                <h4 className="fw-bold text-dark m-0">{isEdit ? 'Update Employee Details' : 'Onboard New Employee'}</h4>
                <button type="button" className="btn-close" onClick={() => setShowFormModal(false)} aria-label="Close"></button>
              </div>
              <form onSubmit={handleFormSubmit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Employee Code</label>
                      <input
                        type="text"
                        name="employeeCode"
                        className="form-control form-control-custom"
                        placeholder="EMP002"
                        value={formData.employeeCode}
                        onChange={handleFormChange}
                        required
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Department</label>
                      <select
                        name="departmentId"
                        className="form-select form-control-custom"
                        value={formData.departmentId}
                        onChange={handleFormChange}
                      >
                        <option value="">Select Department</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        className="form-control form-control-custom"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        className="form-control form-control-custom"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        className="form-control form-control-custom"
                        placeholder="john.doe@nexushr.com"
                        value={formData.email}
                        onChange={handleFormChange}
                        required
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Phone Number</label>
                      <input
                        type="text"
                        name="phone"
                        className="form-control form-control-custom"
                        placeholder="123-456-7890"
                        value={formData.phone}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Gender</label>
                      <select
                        name="gender"
                        className="form-select form-control-custom"
                        value={formData.gender}
                        onChange={handleFormChange}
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
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Designation</label>
                      <input
                        type="text"
                        name="designation"
                        className="form-control form-control-custom"
                        placeholder="Software Engineer"
                        value={formData.designation}
                        onChange={handleFormChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Monthly Salary ($)</label>
                      <input
                        type="number"
                        name="salary"
                        className="form-control form-control-custom"
                        placeholder="5000"
                        value={formData.salary}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Joining Date</label>
                      <input
                        type="date"
                        name="joiningDate"
                        className="form-control form-control-custom"
                        value={formData.joiningDate}
                        onChange={handleFormChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label text-secondary fw-semibold">Role Access</label>
                      <select
                        name="role"
                        className="form-select form-control-custom"
                        value={formData.role}
                        onChange={handleFormChange}
                      >
                        <option value="EMPLOYEE">EMPLOYEE</option>
                        <option value="HR">HR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label text-secondary fw-semibold">Home Address</label>
                      <textarea
                        name="address"
                        className="form-control form-control-custom"
                        rows="2"
                        placeholder="123 Corporate Way, City, Country"
                        value={formData.address}
                        onChange={handleFormChange}
                      ></textarea>
                    </div>

                    {/* Show Password only on Add or if wanted to set manually */}
                    {!isEdit && (
                      <div className="col-12">
                        <label className="form-label text-secondary fw-semibold">Account Password</label>
                        <input
                          type="password"
                          name="password"
                          className="form-control form-control-custom"
                          placeholder="Leave blank for default 'Welcome@123'"
                          value={formData.password}
                          onChange={handleFormChange}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer border-top-0 pt-0">
                  <button type="button" className="btn btn-light border" onClick={() => setShowFormModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom">Save Employee</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedEmployee && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-md modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom-0 pb-0">
                <h4 className="fw-bold text-dark m-0">Employee details</h4>
                <button type="button" className="btn-close" onClick={() => setShowViewModal(false)} aria-label="Close"></button>
              </div>
              <div className="modal-body p-4">
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle fs-3 fw-bold mb-2" style={{ width: '64px', height: '64px' }}>
                    {selectedEmployee.firstName[0]}{selectedEmployee.lastName[0]}
                  </div>
                  <h5 className="fw-bold text-dark m-0">{selectedEmployee.firstName} {selectedEmployee.lastName}</h5>
                  <span className="text-muted">{selectedEmployee.designation || 'Staff'}</span>
                </div>
                <div className="d-flex flex-column gap-2 border-top pt-3">
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Employee Code:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.employeeCode}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Email:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.email}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Phone:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.phone || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Gender:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.gender || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Date of Birth:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.dob || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Department:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.departmentName || 'Unassigned'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Designation:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.designation || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Salary:</span>
                    <span className="fw-semibold text-success">${selectedEmployee.salary?.toLocaleString() || '0'} / mo</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary fw-medium">Joining Date:</span>
                    <span className="fw-semibold text-dark">{selectedEmployee.joiningDate || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between flex-column mt-2">
                    <span className="text-secondary fw-medium">Address:</span>
                    <span className="fw-semibold text-dark mt-1 bg-light p-2 rounded border" style={{ fontSize: '0.85rem' }}>{selectedEmployee.address || '-'}</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top-0 pt-0">
                <button type="button" className="btn btn-secondary" onClick={() => setShowViewModal(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
