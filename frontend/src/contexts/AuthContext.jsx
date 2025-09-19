
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            const response = await api.get('/api/user/profile');
            const userData = response.data;
            
            // إضافة خصائص للمساعدة في تحديد الدور
            userData.isAdmin = userData.role_id === 1;
            userData.isManager = userData.role_id === 2;
            userData.isUser = userData.role_id === 3;
            
            setUser(userData);
        } catch (error) {
            console.error('Erreur de récupération de l\'utilisateur:', error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (credentials) => {
        try {
            const response = await api.post('/api/login', credentials);
            const { token, user: userData } = response.data;
            
            localStorage.setItem('authToken', token);
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // إضافة خصائص للمساعدة في تحديد الدور
            userData.isAdmin = userData.role_id === 1;
            userData.isManager = userData.role_id === 2;
            userData.isUser = userData.role_id === 3;
            
            setUser(userData);
            
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Erreur de connexion' 
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/api/register', userData);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Erreur d\'inscription' 
            };
        }
    };

    const logout = async () => {
        try {
            await api.post('/api/logout');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        } finally {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            delete api.defaults.headers.common['Authorization'];
            setUser(null);
        }
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};