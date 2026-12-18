import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Expense } from '../src/models/Expense.js';

const app = createApp();

describe('SpendWise Expense API Tests', () => {
  before(async () => {
    await connectDB({ useMemoryDb: true });
  });

  after(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Expense.deleteMany({});
  });

  it('GET /api/health confirms API and DB connection', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
  });

  it('validates amount > 0 and invalid ObjectId', async () => {
    const badAmount = await request(app).post('/api/expenses').send({
      title: 'Coffee',
      amount: -10,
      category: 'Food',
    });
    assert.equal(badAmount.status, 400);

    const badId = await request(app).delete('/api/expenses/not-a-valid-id');
    assert.equal(badId.status, 400);
  });

  it('rejects null dates and empty categories when updating an expense', async () => {
    const created = await request(app).post('/api/expenses').send({
      title: 'Coffee',
      amount: 5,
      category: 'Food',
      date: '2026-06-10',
    });
    assert.equal(created.status, 201);

    const id = created.body.data._id;
    for (const body of [{ date: null }, { category: null }, { category: '' }, { category: '   ' }]) {
      const response = await request(app).put(`/api/expenses/${id}`).send(body);
      assert.equal(response.status, 400);
    }
  });

  it('searches expenses by keyword and rejects invalid month filters', async () => {
    const matching = await request(app).post('/api/expenses').send({
      title: 'Bus Pass',
      amount: 150,
      category: 'Transport',
      notes: 'Monthly commute',
    });
    const other = await request(app).post('/api/expenses').send({
      title: 'Coffee',
      amount: 5,
      category: 'Food',
      notes: 'Cafe visit',
    });
    assert.equal(matching.status, 201);
    assert.equal(other.status, 201);

    const search = await request(app).get('/api/expenses?search=commute');
    assert.equal(search.status, 200);
    assert.deepEqual(search.body.data.map((expense) => expense._id), [matching.body.data._id]);

    const invalidMonth = await request(app).get('/api/expenses?month=bad-month');
    assert.equal(invalidMonth.status, 400);
  });

  it('supports full Expense CRUD, filtering, and summary math', async () => {
    const e1 = await request(app).post('/api/expenses').send({
      title: 'Lunch',
      amount: 250,
      category: 'Food',
      date: '2026-06-10',
    });
    assert.equal(e1.status, 201);

    const e2 = await request(app).post('/api/expenses').send({
      title: 'Bus Pass',
      amount: 150,
      category: 'Transport',
      date: '2026-06-11',
    });
    assert.equal(e2.status, 201);

    // Filter by category
    const foodOnly = await request(app).get('/api/expenses?category=Food');
    assert.equal(foodOnly.status, 200);
    assert.equal(foodOnly.body.data.length, 1);

    // Summary totals
    const summary = await request(app).get('/api/expenses/summary?month=2026-06');
    assert.equal(summary.status, 200);
    assert.equal(summary.body.data.totalAmount, 400);
    assert.equal(summary.body.data.count, 2);
    assert.equal(summary.body.data.topCategory, 'Food');

    // Update e1 amount
    const updated = await request(app)
      .put(`/api/expenses/${e1.body.data._id}`)
      .send({ amount: 300 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.amount, 300);

    // Delete e2
    const deleted = await request(app).delete(`/api/expenses/${e2.body.data._id}`);
    assert.equal(deleted.status, 200);

    const listAfter = await request(app).get('/api/expenses');
    assert.equal(listAfter.body.data.length, 1);
  });
});
