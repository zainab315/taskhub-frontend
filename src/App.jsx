import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editingTask, setEditingTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState('dashboard')

  async function fetchTasks() {
    try {
      setError('')
      const response = await fetch(`${API_URL}/api/tasks`)
      if (!response.ok) throw new Error('Could not load tasks')
      setTasks(await response.json())
    } catch {
      setError('Backend connection failed. Check your backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadTasks() {
      await fetchTasks()
    }
    loadTasks()
  }, [])

  async function addTask(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please enter a task title.')
      return
    }

    try {
      setError('')
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      })

      if (!response.ok) throw new Error('Task could not be created')

      setTitle('')
      await fetchTasks()
      setPage('all')
    } catch (err) {
      setError(err.message)
    }
  }

  function openEditPage(task) {
    setEditingTask(task)
    setEditTitle(task.title)
    setError('')
    setPage('edit')
  }

  async function updateTask(e) {
    e.preventDefault()

    if (!editTitle.trim()) {
      setError('Task title is required.')
      return
    }

    try {
      setError('')
      const response = await fetch(`${API_URL}/api/tasks/${editingTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle.trim() }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Task update failed')
      }

      setEditingTask(null)
      setEditTitle('')
      await fetchTasks()
      setPage('all')
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleTask(task) {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed }),
      })
      if (!response.ok) throw new Error('Task update failed')
      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteTask(id) {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Task delete failed')
      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  const completedCount = tasks.filter(task => task.completed).length
  const pendingCount = tasks.length - completedCount

  const visibleTasks = tasks.filter(task => {
    if (page === 'pending') return !task.completed
    if (page === 'completed') return task.completed
    return true
  })

  const pageTitles = {
    dashboard: 'Dashboard',
    all: 'All Tasks',
    add: 'Add New Task',
    edit: 'Edit Task',
    pending: 'Pending Tasks',
    completed: 'Completed Tasks',
  }

  function renderTaskList() {
    return (
      <div className="task-list">
        {loading ? (
          <p className="empty">Loading tasks...</p>
        ) : visibleTasks.length === 0 ? (
          <div className="empty">
            <span>☷</span>
            <h3>No tasks found</h3>
            <p>Add a new task to get started.</p>
          </div>
        ) : visibleTasks.map(task => (
          <div className="task-row" key={task.id}>
            <button
              type="button"
              className={`check ${task.completed ? 'checked' : ''}`}
              onClick={() => toggleTask(task)}
              aria-label="Toggle task completion"
            >
              {task.completed ? '✓' : ''}
            </button>

            <span className={task.completed ? 'task-done' : 'task-title'}>
              {task.title}
            </span>

            <span className={`status ${task.completed ? 'done' : 'pending'}`}>
              {task.completed ? 'Completed' : 'Pending'}
            </span>

            <button
              type="button"
              className="edit-btn"
              onClick={() => openEditPage(task)}
            >
              Edit
            </button>

            <button
              type="button"
              className="delete"
              onClick={() => deleteTask(task.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">Task<span>Hub</span></h2>
        <p className="menu-label">WORKSPACE</p>

        <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}>
          ▦ Dashboard
        </button>
        <button className={`nav-item ${page === 'all' ? 'active' : ''}`} onClick={() => setPage('all')}>
          ☷ All Tasks
        </button>
        <button className={`nav-item ${page === 'add' ? 'active' : ''}`} onClick={() => { setError(''); setPage('add') }}>
          + Add New Task
        </button>
        <button className={`nav-item ${page === 'pending' ? 'active' : ''}`} onClick={() => setPage('pending')}>
          ◷ Pending Tasks
        </button>
        <button className={`nav-item ${page === 'completed' ? 'active' : ''}`} onClick={() => setPage('completed')}>
          ✓ Completed Tasks
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">T</div>
            <div>
              <strong>TaskHub User</strong>
              <small>Personal Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="welcome">WORKSPACE / TASK MANAGEMENT</p>
            <h1>{pageTitles[page]}</h1>
          </div>
          <div className="today">✦ Stay productive</div>
        </header>

        {page === 'dashboard' && (
          <>
            <section className="intro">
              <div>
                <p className="intro-tag">YOUR PRODUCTIVITY SPACE</p>
                <h2>Make today count.</h2>
                <p>Organize your work, complete your goals, and stay focused.</p>
                <button className="primary-btn" onClick={() => setPage('add')}>
                  + Create New Task
                </button>
              </div>
              <div className="intro-icon">✓</div>
            </section>

            <section className="stats">
              <div className="stat-card">
                <span>Total Tasks</span>
                <h2>{tasks.length}</h2>
                <small>All your tasks</small>
              </div>
              <div className="stat-card">
                <span>Pending Tasks</span>
                <h2>{pendingCount}</h2>
                <small>Still to complete</small>
              </div>
              <div className="stat-card">
                <span>Completed Tasks</span>
                <h2>{completedCount}</h2>
                <small>Successfully finished</small>
              </div>
            </section>

            <section className="task-section">
              <div className="section-heading">
                <div>
                  <p className="welcome">TASK MANAGEMENT</p>
                  <h2>Recent Tasks</h2>
                </div>
                <button className="text-btn" onClick={() => setPage('all')}>View All →</button>
              </div>
              {renderTaskList()}
            </section>
          </>
        )}

        {page === 'add' && (
          <section className="task-section">
            <div className="section-heading">
              <div>
                <p className="welcome">TASK MANAGEMENT</p>
                <h2>Create a New Task</h2>
              </div>
            </div>

            <form className="add-form" onSubmit={addTask}>
              <input
                type="text"
                placeholder="Enter your task title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={200}
                autoFocus
              />
              <button type="submit">Create Task</button>
            </form>
            <button className="text-btn" onClick={() => setPage('dashboard')}>
              ← Back to Dashboard
            </button>
          </section>
        )}

        {page === 'edit' && editingTask && (
          <section className="task-section">
            <div className="section-heading">
              <div>
                <p className="welcome">TASK MANAGEMENT</p>
                <h2>Update Your Task</h2>
              </div>
            </div>

            <form className="add-form" onSubmit={updateTask}>
              <input
                type="text"
                placeholder="Enter updated task title..."
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                maxLength={200}
                autoFocus
              />
              <button type="submit">Save Changes</button>
            </form>

            <button
              className="text-btn"
              type="button"
              onClick={() => {
                setEditingTask(null)
                setError('')
                setPage('all')
              }}
            >
              ← Cancel and Go Back
            </button>
          </section>
        )}

        {['all', 'pending', 'completed'].includes(page) && (
          <section className="task-section">
            <div className="section-heading">
              <div>
                <p className="welcome">TASK MANAGEMENT</p>
                <h2>{pageTitles[page]}</h2>
              </div>
              <button className="primary-btn" onClick={() => setPage('add')}>
                + Add Task
              </button>
            </div>
            {renderTaskList()}
          </section>
        )}

        {error && <p className="error">{error}</p>}

        <footer>© 2026 TaskHub · Built for better productivity</footer>
      </main>
    </div>
  )
}

export default App

