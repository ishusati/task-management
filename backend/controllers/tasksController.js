const supabase = require('../supabaseClient');

const TABLE = 'tasks';


const FILTER_MAP = {
  all: null,
  active: false,
  inactive: false,
  completed: true,
};


async function getTasks(req, res) {
  try {
    const { search = '', status = 'all' } = req.query;

    const normalizedStatus = String(status).toLowerCase();
    if (!(normalizedStatus in FILTER_MAP)) {
      return res.status(400).json({
        error: `Invalid status filter "${status}". Must be one of: all, active, inactive, completed.`,
      });
    }

    let query = supabase.from(TABLE).select('*').order('created_at', { ascending: false });

    if (search && search.trim() !== '') {
      // Case-insensitive partial match on title (and description) using Postgres ILIKE
      query = query.or(`title.ilike.%${search.trim()}%,description.ilike.%${search.trim()}%`);
    }

    const completedFilter = FILTER_MAP[normalizedStatus];
    if (completedFilter !== null) {
      query = query.eq('completed', completedFilter);
    }

    const { data, error } = await query;

    if (error) throw error;

    return res.status(200).json(data);
  } catch (err) {
    console.error('getTasks error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch tasks.' });
  }
}


async function createTask(req, res) {
  try {
    const { title, description = '' } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Task title is required.' });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
    }

    const { data, error } = await supabase
      .from(TABLE)
      .insert([{ title: title.trim(), description: description?.trim() || '', completed: false }])
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json(data);
  } catch (err) {
    console.error('createTask error:', err.message);
    return res.status(500).json({ error: 'Failed to create task.' });
  }
}


async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const { title, description, completed } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Task id is required.' });
    }

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ error: 'Task title cannot be empty.' });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = String(description).trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: '"completed" must be a boolean.' });
      }
      updates.completed = completed;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' });
    }

    const { data, error } = await supabase
      .from(TABLE)
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: `Task with id ${id} not found.` });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('updateTask error:', err.message);
    return res.status(500).json({ error: 'Failed to update task.' });
  }
}


async function deleteTask(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Task id is required.' });
    }

    const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select().single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: `Task with id ${id} not found.` });
    }

    return res.status(200).json({ message: 'Task deleted successfully.', task: data });
  } catch (err) {
    console.error('deleteTask error:', err.message);
    return res.status(500).json({ error: 'Failed to delete task.' });
  }
}

module.exports = { getTasks, createTask, updateTask, deleteTask };
