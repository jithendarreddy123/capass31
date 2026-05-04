import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

function createMockPool() {
  const tasks = [];
  let nextId = 1;

  return {
    async query(sql, params = []) {
      if (sql.includes('SELECT 1')) {
        return { rows: [{ '?column?': 1 }], rowCount: 1 };
      }

      if (sql.includes('SELECT id, title')) {
        return { rows: [...tasks].sort((a, b) => b.id - a.id), rowCount: tasks.length };
      }

      if (sql.includes('INSERT INTO tasks')) {
        const task = {
          id: nextId++,
          title: params[0],
          description: params[1],
          completed: false,
          created_at: new Date().toISOString()
        };
        tasks.push(task);
        return { rows: [task], rowCount: 1 };
      }

      if (sql.includes('UPDATE tasks')) {
        const task = tasks.find((item) => item.id === Number(params[3]));
        if (!task) {
          return { rows: [], rowCount: 0 };
        }
        task.title = params[0];
        task.description = params[1];
        task.completed = params[2];
        return { rows: [task], rowCount: 1 };
      }

      if (sql.includes('DELETE FROM tasks')) {
        const index = tasks.findIndex((item) => item.id === Number(params[0]));
        if (index === -1) {
          return { rows: [], rowCount: 0 };
        }
        tasks.splice(index, 1);
        return { rows: [], rowCount: 1 };
      }

      throw new Error(`Unexpected query: ${sql}`);
    }
  };
}

test('creates, lists, updates, and deletes tasks', async () => {
  const app = createApp(createMockPool());

  const created = await request(app)
    .post('/api/tasks')
    .send({ title: 'Demo CRUD', description: 'Create task' })
    .expect(201);

  assert.equal(created.body.title, 'Demo CRUD');
  assert.equal(created.body.completed, false);

  const listed = await request(app).get('/api/tasks').expect(200);
  assert.equal(listed.body.length, 1);

  const updated = await request(app)
    .put(`/api/tasks/${created.body.id}`)
    .send({ title: 'Demo CRUD updated', description: 'Updated task', completed: true })
    .expect(200);

  assert.equal(updated.body.completed, true);

  await request(app).delete(`/api/tasks/${created.body.id}`).expect(204);

  const empty = await request(app).get('/api/tasks').expect(200);
  assert.equal(empty.body.length, 0);
});
