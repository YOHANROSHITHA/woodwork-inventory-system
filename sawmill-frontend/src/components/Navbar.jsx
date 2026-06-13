import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiLogOut, FiUser, FiHome, FiUpload, FiPackage, FiSettings, FiMenu, FiX
} from 'react-icons/fi';
import { useState } from 'react';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🪵</span>
          <span className="brand-name">SawMill<span className="brand-accent">Pro</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            <FiHome /> Home
          </Link>

          {user && user.role === 'user' && (
            <>
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiUpload /> Upload Plan
              </Link>
              <Link to="/my-orders" className={`nav-link ${isActive('/my-orders') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiPackage /> My Orders
              </Link>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiSettings /> Admin
              </Link>
              <Link to="/admin/orders" className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiPackage /> Orders
              </Link>
            </>
          )}

          {!user ? (
            <div className="nav-auth">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          ) : (
            <div className="nav-user">
              <span className="user-badge">
                <FiUser />
                {user.name}
                <span className={`role-tag ${user.role}`}>{user.role}</span>
              </span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </nav>
  );
}
