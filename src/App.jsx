import { useState, useEffect } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:8080/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTaskData, setEditTaskData] = useState({
    title: '',
    description: '',
    status: 'PENDING',
    dueDate: ''
  });

  // Fetch all tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const task = {
      title: newTaskTitle,
      description: newTaskDescription,
      status: 'PENDING', // Default status for new tasks
      dueDate: newTaskDueDate || null
    };

    try {
      const response = await fetch(`${API_BASE_URL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
      });
      if (response.ok) {
        const createdTask = await response.json();
        setTasks([...tasks, createdTask]);
        setNewTaskTitle('');
        setNewTaskDescription('');
        setNewTaskDueDate('');
        setIsFormExpanded(false);
      }
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setTasks(tasks.filter(task => task.id !== id));
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const toggleTask = async (id, currentStatus) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStatus),
      });
      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(tasks.map(task => 
          task.id === id ? updatedTask : task
        ));
      }
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditTaskData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      dueDate: task.dueDate || ''
    });
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
  };

  const updateTask = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editTaskData,
          dueDate: editTaskData.dueDate || null
        }),
      });
      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(tasks.map(task => 
          task.id === id ? updatedTask : task
        ));
        setEditingTaskId(null);
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="task-container">
      <h1>Task Manager</h1>
      
      <form onSubmit={addTask} className={`task-form-container ${isFormExpanded ? 'expanded' : 'collapsed'}`}>
        <div className="form-header" onClick={() => setIsFormExpanded(!isFormExpanded)}>
          <div className="form-group title-group">
            {isFormExpanded ? (
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder="Task title..."
                className="task-input title-input"
                autoFocus
                required
              />
            ) : (
              <div className="task-input title-input-placeholder">
                {newTaskTitle || "+Add Task..."}
              </div>
            )}
          </div>
          <button type="button" className="expand-toggle">
            {isFormExpanded ? '▲' : '▼'}
          </button>
        </div>
        
        {isFormExpanded && (
          <div className="form-body">
            <div className="form-group">
              <textarea
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
                placeholder="Description (optional)..."
                className="task-input"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="due-date">Due Date:</label>
                <input
                  id="due-date"
                  type="datetime-local"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="task-input"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="add-button">Add Task</button>
              </div>
            </div>
          </div>
        )}
      </form>

      <ul className="task-list">
        {tasks.map(task => (
          <li key={task.id} className={`task-item ${task.status === 'COMPLETED' ? 'completed' : ''}`}>
            {editingTaskId === task.id ? (
              <div className="edit-mode-expanded">
                <input
                  type="text"
                  value={editTaskData.title}
                  onChange={(e) => setEditTaskData({ ...editTaskData, title: e.target.value })}
                  className="edit-input"
                  required
                />
                <textarea
                  value={editTaskData.description}
                  onChange={(e) => setEditTaskData({ ...editTaskData, description: e.target.value })}
                  className="edit-input"
                  placeholder="Description..."
                />
                <div className="edit-row">
                  <select 
                    value={editTaskData.status}
                    onChange={(e) => setEditTaskData({ ...editTaskData, status: e.target.value })}
                    className="edit-input"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  <input
                    type="datetime-local"
                    value={editTaskData.dueDate}
                    onChange={(e) => setEditTaskData({ ...editTaskData, dueDate: e.target.value })}
                    className="edit-input"
                  />
                </div>
                <div className="edit-actions">
                  <button onClick={() => updateTask(task.id)} className="save-button">Save</button>
                  <button onClick={cancelEditing} className="cancel-button">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="view-mode">
                <div className="task-content">
                  <input 
                    type="checkbox" 
                    checked={task.status === 'COMPLETED'} 
                    onChange={() => toggleTask(task.id, task.status)}
                    className="task-checkbox"
                  />
                  <div className="task-info">
                    <span className="task-title">{task.title}</span>
                    {task.description && <p className="task-description">{task.description}</p>}
                    {task.dueDate && <p className="task-due-date">Due: {formatDate(task.dueDate)}</p>}
                    <span className={`status-badge ${task.status.toLowerCase()}`}>{task.status}</span>
                  </div>
                </div>
                <div className="task-actions">
                  <button onClick={() => startEditing(task)} className="edit-button">Edit</button>
                  <button onClick={() => deleteTask(task.id)} className="delete-button">Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {tasks.length === 0 && <p className="empty-message">No tasks yet. Add one above!</p>}
    </div>
  );
}

export default App
