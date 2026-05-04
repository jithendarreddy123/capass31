import express from 'express';
import cors from 'cors';

export function createApp(pool) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', async (_req, res, next) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok' });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/tasks', async (_req, res, next) => {
    try {
      const result = await pool.query(
        'SELECT id, title, description, completed, created_at FROM tasks ORDER BY id DESC'
      );
      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const { title, description = '' } = req.body;
      if (!title || !title.trim()) {
        return res.status(400).json({ message: 'Title is required.' });
      }

      const result = await pool.query(
        `INSERT INTO tasks (title, description)
         VALUES ($1, $2)
         RETURNING id, title, description, completed, created_at`,
        [title.trim(), description.trim()]
      );
      return res.status(201).json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  app.put('/api/tasks/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { title, description = '', completed = false } = req.body;
      if (!title || !title.trim()) {
        return res.status(400).json({ message: 'Title is required.' });
      }

      const result = await pool.query(
        `UPDATE tasks
         SET title = $1, description = $2, completed = $3
         WHERE id = $4
         RETURNING id, title, description, completed, created_at`,
        [title.trim(), description.trim(), Boolean(completed), id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Task not found.' });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      return next(error);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Task not found.' });
      }
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ message: 'Internal server error.' });
  });

  return app;
}
