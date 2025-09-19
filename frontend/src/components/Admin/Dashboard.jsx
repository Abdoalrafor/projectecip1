import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role_id: 3
  });
  const [showUserForm, setShowUserForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersResponse, tasksResponse] = await Promise.all([
        api.get('/api/admin/users'),
        api.get('/api/tasks')
      ]);
      
      setUsers(usersResponse.data);
      setTasks(tasksResponse.data);
      
      // حساب الإحصائيات
      setStats({
        totalUsers: usersResponse.data.length,
        totalTasks: tasksResponse.data.length,
        completedTasks: tasksResponse.data.filter(task => task.status === 'done').length,
        pendingTasks: tasksResponse.data.filter(task => task.status !== 'done').length
      });
    } catch (error) {
      console.error('Erreur de récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/users', newUser);
      
      setNewUser({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role_id: 3
      });
      setShowUserForm(false);
      fetchData(); // Actualiser la liste des utilisateurs
      
      alert('Utilisateur créé avec succès!');
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      alert('Erreur lors de la création de l\'utilisateur');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
      try {
        await api.delete(`/api/admin/users/${userId}`);
        fetchData(); // Actualiser la liste des utilisateurs
        alert('Utilisateur supprimé avec succès!');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'utilisateur');
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche?')) {
      try {
        await api.delete(`/api/tasks/${taskId}`);
        fetchData(); // Actualiser la liste des tâches
        alert('Tâche supprimée avec succès!');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de la tâche');
      }
    }
  };

  const getRoleName = (roleId) => {
    switch (roleId) {
      case 1: return 'Administrateur';
      case 2: return 'Manager';
      case 3: return 'Utilisateur';
      default: return 'Inconnu';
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
      <h1>Tableau de Bord Administrateur</h1>
      
      <div className="stats-section">
        <div className="stat-card">
          <h3>Utilisateurs Totaux</h3>
          <p>{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Tâches Totales</h3>
          <p>{stats.totalTasks}</p>
        </div>
        <div className="stat-card">
          <h3>Tâches Terminées</h3>
          <p>{stats.completedTasks}</p>
        </div>
        <div className="stat-card">
          <h3>Tâches En Attente</h3>
          <p>{stats.pendingTasks}</p>
        </div>
      </div>

      <div className="admin-actions">
        <button 
          className="btn-primary"
          onClick={() => setShowUserForm(!showUserForm)}
        >
          {showUserForm ? 'Annuler' : 'Créer un Nouvel Utilisateur'}
        </button>

        {showUserForm && (
          <div className="user-form">
            <h3>Créer un Nouvel Utilisateur</h3>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label>Nom complet:</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                  placeholder="Nom complet de l'utilisateur"
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                  placeholder="Email de l'utilisateur"
                />
              </div>
              <div className="form-group">
                <label>Mot de passe:</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                  placeholder="Mot de passe"
                />
              </div>
              <div className="form-group">
                <label>Confirmer le mot de passe:</label>
                <input
                  type="password"
                  value={newUser.password_confirmation}
                  onChange={(e) => setNewUser({...newUser, password_confirmation: e.target.value})}
                  required
                  placeholder="Confirmer le mot de passe"
                />
              </div>
              <div className="form-group">
                <label>Rôle:</label>
                <select
                  value={newUser.role_id}
                  onChange={(e) => setNewUser({...newUser, role_id: parseInt(e.target.value)})}
                  required
                >
                  <option value={3}>Utilisateur</option>
                  <option value={2}>Manager</option>
                  <option value={1}>Administrateur</option>
                </select>
              </div>
              <button type="submit" className="btn-success">
                Créer l'Utilisateur
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="admin-sections">
        <div className="section">
          <h2>Gestion des Utilisateurs</h2>
          {users.length === 0 ? (
            <p>Aucun utilisateur trouvé</p>
          ) : (
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Date de création</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge role-${user.role_id}`}>
                          {getRoleName(user.role_id)}
                        </span>
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <button 
                          className="btn-danger"
                          onClick={() => handleDeleteUser(user.id)}
                          disabled={user.role_id === 1} // Ne pas permettre la suppression des admins
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="section">
          <h2>Gestion des Tâches</h2>
          {tasks.length === 0 ? (
            <p>Aucune tâche trouvée</p>
          ) : (
            <div className="tasks-table">
              <table>
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Description</th>
                    <th>Assigné à</th>
                    <th>Assigné par</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(task => (
                    <tr key={task.id}>
                      <td>{task.title}</td>
                      <td>{task.description}</td>
                      <td>{task.user?.name}</td>
                      <td>{task.assigned_by?.name}</td>
                      <td>
                        <span className={`status-badge status-${task.status}`}>
                          {getStatusText(task.status)}
                        </span>
                      </td>
                      <td>{new Date(task.created_at).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <button 
                          className="btn-danger"
                          onClick={() => handleDeleteTask(task.id)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;