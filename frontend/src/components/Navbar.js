import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">⚡</span>
        <span className="brand-text">EmpAnalytics</span>
      </div>
      {user && (
        <div className="nav-links">
          <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
          <Link to="/employees" className={isActive('/employees')}>Employees</Link>
          <Link to="/employees/add" className={isActive('/employees/add')}>Add Employee</Link>
          <Link to="/ai-recommendations" className={isActive('/ai-recommendations')}>AI Insights</Link>
        </div>
      )}
      {user && (
        <div className="nav-user">
          <span className="user-badge">{user.role.toUpperCase()}</span>
          <span className="user-name">{user.name}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
