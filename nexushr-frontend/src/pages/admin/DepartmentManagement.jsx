import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (err) {
      setError('Failed to fetch departments.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEdit(false);
    setFormData({ id: '', name: '', description: '' });
    setShowFormModal(true);
  };

  const handleOpenEditModal = (dept) => {
    setIsEdit(true);
    setFormData({
      id: dept.id,
      name: dept.name,
      description: dept.description || ''
    });
    setShowFormModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (isEdit) {
        await api.put(`/departments/${formData.id}`, formData);
        setSuccess('Department updated successfully.');
      } else {
        await api.post('/departments', formData);
        setSuccess('Department created successfully.');
      }
      setShowFormModal(false);
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save department.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department? Employees inside this department will be unassigned.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/departments/${id}`);
      setSuccess('Department deleted successfully.');
      fetchDepartments();
    } catch (err) {
      setError('Failed to delete department.');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Department Management</h2>
          <p className="text-muted m-0">Configure structural units, organizational divisions, and employee alignments</p>
        </div>
        <button onClick={handleOpenAddModal} className="btn btn-primary-custom d-flex align-items-center">
          <i className="bi bi-plus-lg me-2"></i> Create Department
        </button>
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
        ) : departments.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-building fs-1 d-block mb-3"></i>
            No departments found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom m-0">
              <thead>
                <tr>
                  <th>Department Name</th>
                  <th>Description</th>
                  <th>Headcount</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept.id}>
                    <td>
                      <span className="fw-bold text-dark">{dept.name}</span>
                    </td>
                    <td>{dept.description || <span className="text-muted">No description</span>}</td>
                    <td>
                      <span className="badge bg-primary-light text-primary fw-semibold p-2">
                        <i className="bi bi-people-fill me-1"></i> {dept.employeeCount || 0}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <button onClick={() => handleOpenEditModal(dept)} className="btn btn-sm btn-light border" title="Edit">
                          <i className="bi bi-pencil-square text-warning"></i>
                        </button>
                        <button onClick={() => handleDelete(dept.id)} className="btn btn-sm btn-light border" title="Delete">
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
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom-0 pb-0">
                <h4 className="fw-bold text-dark m-0">{isEdit ? 'Update Department' : 'Create Department'}</h4>
                <button type="button" className="btn-close" onClick={() => setShowFormModal(false)} aria-label="Close"></button>
              </div>
              <form onSubmit={handleFormSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-secondary fw-semibold">Department Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control form-control-custom"
                      placeholder="Engineering, Sales, etc."
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-secondary fw-semibold">Description</label>
                    <textarea
                      name="description"
                      className="form-control form-control-custom"
                      rows="3"
                      placeholder="Brief details about department operations..."
                      value={formData.description}
                      onChange={handleFormChange}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-top-0 pt-0">
                  <button type="button" className="btn btn-light border" onClick={() => setShowFormModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-custom">Save Department</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
