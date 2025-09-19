import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const ManagerDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    user_id: ''
  });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksResponse, usersResponse] = await Promise.all([
        api.get('/api/tasks'),
        api.get('/api/admin/users')
      ]);
      
      setTasks(tasksResponse.data);
      setUsers(usersResponse.data.filter(user => user.role_id === 3)); // المستخدمون العاديون فقط
    } catch (error) {
      console.error('Erreur de récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/tasks', {
        ...newTask,
        assigned_by: user.id
      });
      
      setNewTask({ title: '', description: '', user_id: '' });
      setShowTaskForm(false);
      fetchData(); // Refresh tasks list
      
      alert('Tâche créée avec succès!');
    } catch (error) {
      console.error('Erreur lors de la création de la tâche:', error);
      alert('Erreur lors de la création de la tâche');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/api/tasks/${taskId}`, {
        status: newStatus
      });
      
      fetchData(); // Refresh tasks list
      alert('Statut de la tâche mis à jour!');
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      alert('Erreur lors de la mise à jour');
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="dashboard-container">
      <h1>Tableau de Bord Manager</h1>
      
      <div className="stats-section">
        <div className="stat-card">
          <h3>Tâches Total</h3>
          <p>{tasks.length}</p>
        </div>
        <div className="stat-card">
          <h3>Utilisateurs</h3>
          <p>{users.length}</p>
        </div>
        <div className="stat-card">
          <h3>Tâches À Faire</h3>
          <p>{tasks.filter(task => task.status === 'todo').length}</p>
        </div>
      </div>

      <div className="action-section">
        <button 
          className="btn-primary"
          onClick={() => setShowTaskForm(!showTaskForm)}
        >
          {showTaskForm ? 'Annuler' : 'Créer une Nouvelle Tâche'}
        </button>

        {showTaskForm && (
          <div className="task-form">
            <h3>Créer une Nouvelle Tâche</h3>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Titre:</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description:</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Assigner à:</label>
                <select
                  value={newTask.user_id}
                  onChange={(e) => setNewTask({...newTask, user_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionner un utilisateur</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-success">
                Créer la Tâche
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="tasks-section">
        <h2>Tâches de l'équipe</h2>
        {tasks.length === 0 ? (
          <p>Aucune tâche disponible</p>
        ) : (
          <div className="tasks-grid">
            {tasks.map(task => (
              <div key={task.id} className="task-card">
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                <div className="task-meta">
                  <span>Assigné à: {task.user?.name}</span>
                  <span>Par: {task.assigned_by?.name}</span>
                </div>
                <div className="task-actions">
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                    className="status-select"
                  >
                    <option value="todo">À faire</option>
                    <option value="in_progress">En cours</option>
                    <option value="done">Terminée</option>
                  </select>
                </div>
                <div className={`task-status task-${task.status}`}>
                  {task.status === 'todo' && 'À faire'}
                  {task.status === 'in_progress' && 'En cours'}
                  {task.status === 'done' && 'Terminée'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;