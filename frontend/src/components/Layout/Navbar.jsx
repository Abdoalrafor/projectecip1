
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const getUserDashboardPath = () => {
    if (user.isAdmin) return '/admin';
    if (user.isManager) return '/manager';
    return '/user';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <Link to={getUserDashboardPath()}>
            {user.isAdmin ? 'Espace Admin' : user.isManager ? 'Espace Manager' : 'Espace Utilisateur'}
          </Link>
        </div>
        
        <div className="nav-links">
          <span className="welcome-text">Bonjour, {user.name}</span>
          
          {user.isAdmin && (
            <Link to="/admin" className="nav-link">
              Dashboard Admin
            </Link>
          )}
          
          {user.isManager && (
            <Link to="/manager" className="nav-link">
              Dashboard Manager
            </Link>
          )}
          
          <Link to={getUserDashboardPath()} className="nav-link">
            Mon Espace
          </Link>
          
          <button onClick={handleLogout} className="logout-btn">
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;