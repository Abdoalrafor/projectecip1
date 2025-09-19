
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Register = () => {
    const [userData, setUserData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();

    const handleChange = (e) => {
        setUserData({
            ...userData,
            [e.target.name]: e.target.value
        });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        
        if (userData.password !== userData.password_confirmation) {
            setError('Les mots de passe ne correspondent pas');
            setLoading(false);
            return;
        }
        
        const result = await register(userData);
        
        if (result.success) {
            setSuccess('Inscription réussie! Vous pouvez maintenant vous connecter.');
            setUserData({
                name: '',
                email: '',
                password: '',
                password_confirmation: ''
            });
        } else {
            setError(result.message);
        }
        
        setLoading(false);
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Inscription</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nom complet:</label>
                        <input
                            type="text"
                            name="name"
                            value={userData.name}
                            onChange={handleChange}
                            required
                            placeholder="Entrez votre nom complet"
                        />
                    </div>
                    <div className="form-group">
                        <label>Email:</label>
                        <input
                            type="email"
                            name="email"
                            value={userData.email}
                            onChange={handleChange}
                            required
                            placeholder="Entrez votre email"
                        />
                    </div>
                    <div className="form-group">
                        <label>Mot de passe:</label>
                        <input
                            type="password"
                            name="password"
                            value={userData.password}
                            onChange={handleChange}
                            required
                            placeholder="Créez un mot de passe"
                        />
                    </div>
                    <div className="form-group">
                        <label>Confirmer le mot de passe:</label>
                        <input
                            type="password"
                            name="password_confirmation"
                            value={userData.password_confirmation}
                            onChange={handleChange}
                            required
                            placeholder="Confirmez votre mot de passe"
                        />
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    {success && <div className="success-message">{success}</div>}
                    <button type="submit" disabled={loading}>
                        {loading ? 'Inscription...' : 'S\'inscrire'}
                    </button>
                </form>
                <p className="auth-link">
                    Vous avez déjà un compte? <Link to="/login">Se connecter</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;