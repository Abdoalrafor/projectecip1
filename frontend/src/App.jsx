
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import AdminDashboard from './components/Admin/Dashboard';
import ManagerDashboard from './components/Manager/Dashboard';
import UserDashboard from './components/User/Dashboard';
import Navbar from './components/Layout/Navbar';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import './App.css';

function AppContent() {
  const { user } = useAuth();

  return (
    <div className="App">
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to={user.isAdmin ? "/admin" : user.isManager ? "/manager" : "/user"} /> : <Login />
        } />
        <Route path="/register" element={
          user ? <Navigate to={user.isAdmin ? "/admin" : user.isManager ? "/manager" : "/user"} /> : <Register />
        } />
        
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/manager/*" element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <ManagerDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/user/*" element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'user']}>
            <UserDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/" element={
          user ? <Navigate to={user.isAdmin ? "/admin" : user.isManager ? "/manager" : "/user"} /> : <Navigate to="/login" />
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;