import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import LeaveManagement from './pages/admin/LeaveManagement';

import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import Profile from './pages/employee/Profile';
import Attendance from './pages/employee/Attendance';
import LeaveRequest from './pages/employee/LeaveRequest';

const DashboardLayout = () => {
  const [mobileShow, setMobileShow] = useState(false);

  const toggleSidebar = () => {
    setMobileShow(!mobileShow);
  };

  return (
    <div className="d-flex">
      <Sidebar showMobile={mobileShow} />
      <div className="main-wrapper w-100 min-vh-100 d-flex flex-column">
        <Navbar toggleMobileSidebar={toggleSidebar} />
        <div className="content-body flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

function AppRoutes() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes with Sidebar Layout */}
      <Route element={<DashboardLayout />}>
        {/* Admin / HR Dashboard Routes */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/employees" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR']}>
              <EmployeeManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/departments" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR']}>
              <DepartmentManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/leaves" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR']}>
              <LeaveManagement />
            </ProtectedRoute>
          } 
        />

        {/* Employee Dashboard Routes */}
        <Route 
          path="/employee/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <EmployeeDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/employee/profile" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/employee/attendance" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <Attendance />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/employee/leaves" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <LeaveRequest />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* Fallback routing */}
      <Route 
        path="*" 
        element={
          user ? (
            user.role === 'EMPLOYEE' ? (
              <Navigate to="/employee/dashboard" replace />
            ) : (
              <Navigate to="/admin/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
