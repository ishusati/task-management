import { useState } from 'react';

export default function TaskItem({ task, onToggleComplete, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  function startEditing() {
    setTitle(task.title);
    setDescription(task.description || '');
    setError('');
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setError('');
  }

  async function handleSave() {
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    setIsBusy(true);
    try {
      await onEdit(task.id, { title: title.trim(), description: description.trim() });
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleToggle() {
    setIsBusy(true);
    try {
      await onToggleComplete(task.id, !task.completed);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete task "${task.title}"? This cannot be undone.`)) return;
    setIsBusy(true);
    try {
      await onDelete(task.id);
    } catch (err) {
      setError(err.message);
      setIsBusy(false);
    }
  }

  if (isEditing) {
    return (
      <li className="task-item task-item--editing">
        <div className="task-item__edit-fields">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="task-form__input"
            maxLength={200}
            autoFocus
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="task-form__textarea"
            rows={2}
          />
          {error && <p className="form-error">{error}</p>}
          <div className="task-item__actions">
            <button className="btn btn--primary" onClick={handleSave} disabled={isBusy}>
              Save
            </button>
            <button className="btn btn--ghost" onClick={cancelEditing} disabled={isBusy}>
              Cancel
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={`task-item ${task.completed ? 'task-item--completed' : ''}`}>
      <label className="task-item__checkbox-wrap">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggle}
          disabled={isBusy}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        />
      </label>

      <div className="task-item__body">
        <p className="task-item__title">{task.title}</p>
        {task.description && <p className="task-item__description">{task.description}</p>}
        {error && <p className="form-error">{error}</p>}
      </div>

      <div className="task-item__actions">
        <button className="btn btn--ghost" onClick={startEditing} disabled={isBusy}>
          Edit
        </button>
        <button className="btn btn--danger" onClick={handleDelete} disabled={isBusy}>
          Delete
        </button>
      </div>
    </li>
  );
}
