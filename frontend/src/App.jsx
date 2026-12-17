import { useEffect, useState, useCallback } from 'react';
import TaskForm from '../components/TaskForm';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import { fetchTasks, createTask, updateTask, deleteTask } from '../api/tasks';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [pageError, setPageError] = useState('');

  const loadTasks = useCallback(async (searchValue, filterValue) => {
    setIsLoading(true);
    setPageError('');
    try {
      const data = await fetchTasks({ search: searchValue, status: filterValue });
      setTasks(data);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounce search input so we don't hit the API on every keystroke.
  // Search and filter are always sent together so they combine correctly.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks(search, filter);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, filter, loadTasks]);

  async function handleAddTask({ title, description }) {
    setIsSubmitting(true);
    try {
      await createTask({ title, description });
      await loadTasks(search, filter);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleComplete(id, completed) {
    await updateTask(id, { completed });
    await loadTasks(search, filter);
  }

  async function handleEdit(id, updates) {
    await updateTask(id, updates);
    await loadTasks(search, filter);
  }

  async function handleDelete(id) {
    await deleteTask(id);
    await loadTasks(search, filter);
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Task Manager</h1>
        <p className="app__subtitle">Stay on top of what needs to get done.</p>
      </header>

      <main className="app__main">
        <TaskForm onAddTask={handleAddTask} isSubmitting={isSubmitting} />

        <div className="app__controls">
          <SearchBar value={search} onChange={setSearch} />
          <FilterBar activeFilter={filter} onChange={setFilter} />
        </div>

        {pageError && <p className="form-error form-error--page">{pageError}</p>}

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
