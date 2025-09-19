
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const UserDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/api/tasks');
      // تصفية المهام الخاصة بالمستخدم الحالي فقط
      const userTasks = response.data.filter(task => task.user_id === user.id);
      setTasks(userTasks);
    } catch (error) {
      console.error('Erreur de récupération des tâches:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'todo': return 'À faire';
      case 'in_progress': return 'En cours';
      case 'done': return 'Terminée';
      default: return status;
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="dashboard-container">
      <h1>Tableau de Bord Utilisateur</h1>
      
      <div className="user-welcome">
        <h2>Bienvenue, {user.name}!</h2>
        <p>Voici vos tâches assignées</p>
      </div>
      
      <div className="stats-section">
        <div className="stat-card">
          <h3>Tâches Total</h3>
          <p>{tasks.length}</p>
        </div>
        <div className="stat-card">
          <h3>À Faire</h3>
          <p>{tasks.filter(task => task.status === 'todo').length}</p>
        </div>
        <div className="stat-card">
          <h3>En Cours</h3>
          <p>{tasks.filter(task => task.status === 'in_progress').length}</p>
        </div>
        <div className="stat-card">
          <h3>Terminées</h3>
          <p>{tasks.filter(task => task.status === 'done').length}</p>
        </div>
      </div>

      <div className="tasks-section">
        <h2>Mes Tâches</h2>
        {tasks.length === 0 ? (
          <div className="no-tasks">
            <p>Aucune tâche assignée pour le moment</p>
            <span>🎉 Profitez de votre journée!</span>
          </div>
        ) : (
          <div className="tasks-grid">
            {tasks.map(task => (
              <div key={task.id} className="task-card">
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span className={`task-badge task-${task.status}`}>
                    {getStatusText(task.status)}
                  </span>
                </div>
                <p className="task-description">{task.description}</p>
                <div className="task-meta">
                  <div className="meta-item">
                    <strong>Assignée par:</strong> {task.assigned_by?.name}
                  </div>
                  <div className="meta-item">
                    <strong>Date:</strong> {new Date(task.created_at).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                {task.status === 'done' && (
                  <div className="task-completed">
                    ✅ Tâche complétée
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="user-actions">
        <h3>Actions Disponibles</h3>
        <div className="actions-grid">
          <div className="action-card">
            <h4>📋 Voir les Détails</h4>
            <p>Consulter les détails de vos tâches</p>
          </div>
          <div className="action-card">
            <h4>📊 Progression</h4>
            <p>Suivre l'avancement de vos travaux</p>
          </div>
          <div className="action-card">
            <h4>👤 Profil</h4>
            <p>Gérer vos informations personnelles</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;