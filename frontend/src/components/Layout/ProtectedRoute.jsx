
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  // التحقق من الصلاحيات
  const hasAccess = 
    (allowedRoles.includes('admin') && user.isAdmin) ||
    (allowedRoles.includes('manager') && user.isManager) ||
    (allowedRoles.includes('user') && user.isUser);

  if (!hasAccess) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;