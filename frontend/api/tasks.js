import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Helper to normalize error messages coming from the backend
function extractErrorMessage(error) {
  return error?.response?.data?.error || error.message || 'Something went wrong. Please try again.';
}

export async function fetchTasks({ search = '', status = 'all' } = {}) {
  try {
    const { data } = await client.get('/tasks', { params: { search, status } });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function createTask({ title, description }) {
  try {
    const { data } = await client.post('/tasks', { title, description });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function updateTask(id, updates) {
  try {
    const { data } = await client.put(`/tasks/${id}`, updates);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function deleteTask(id) {
  try {
    const { data } = await client.delete(`/tasks/${id}`);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}
