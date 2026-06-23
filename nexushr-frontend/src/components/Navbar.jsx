import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ toggleMobileSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const getBadgeClass = (role) => {
    if (role === 'ADMIN') return 'bg-danger';
    if (role === 'HR') return 'bg-warning text-dark';
    return 'bg-success';
  };

  return (
    <nav className="top-navbar">
      <div className="d-flex align-items-center">
        <button 
          className="btn btn-link text-dark d-lg-none p-0 me-3" 
          onClick={toggleMobileSidebar}
          aria-label="Toggle Navigation"
        >
          <i className="bi bi-list fs-3"></i>
        </button>
        <span className="h5 m-0 fw-semibold text-secondary d-none d-sm-inline-block">
          Welcome to NexusHR
        </span>
      </div>
      <div className="d-flex align-items-center">
        <div className="d-flex flex-column align-items-end me-3">
          <span className="fw-semibold text-dark">{user.name}</span>
          <span className={`badge ${getBadgeClass(user.role)} mt-1`} style={{ fontSize: '0.75rem' }}>
            {user.role}
          </span>
        </div>
        <div className="border-start ps-3">
          <button onClick={handleLogout} className="btn btn-outline-danger btn-sm d-flex align-items-center">
            <i className="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
