import TaskItem from './TaskItem';

export default function TaskList({ tasks, isLoading, onToggleComplete, onEdit, onDelete }) {
  if (isLoading) {
    return <p className="task-list__status">Loading tasks…</p>;
  }

  if (tasks.length === 0) {
    return <p className="task-list__status">No tasks found.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
