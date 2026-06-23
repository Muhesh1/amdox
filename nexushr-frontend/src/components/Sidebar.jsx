import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ showMobile }) => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  const isAdminOrHr = user.role === 'ADMIN' || user.role === 'HR';

  return (
    <div className={`sidebar ${showMobile ? 'show' : ''}`}>
      <div className="brand">
        <h4 className="m-0 text-white fw-bold">
          <i className="bi bi-activity text-primary me-2"></i>NexusHR
        </h4>
      </div>
      <div className="nav flex-column mt-3">
        {isAdminOrHr ? (
          <>
            <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-speedometer2"></i> Dashboard
            </NavLink>
            <NavLink to="/admin/employees" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-people"></i> Employees
            </NavLink>
            <NavLink to="/admin/departments" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-building"></i> Departments
            </NavLink>
            <NavLink to="/admin/leaves" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-calendar-check"></i> Leave Requests
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/employee/dashboard" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-speedometer2"></i> Dashboard
            </NavLink>
            <NavLink to="/employee/profile" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-person-circle"></i> My Profile
            </NavLink>
            <NavLink to="/employee/attendance" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-clock"></i> Attendance
            </NavLink>
            <NavLink to="/employee/leaves" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
              <i className="bi bi-calendar-plus"></i> Leave Requests
            </NavLink>
          </>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
