const request = require('supertest');
const app = require('../src/app');

describe('DevOps Microservice API Tests', () => {
  describe('GET /api/v1/health', () => {
    it('should return 200 and healthy status', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('status', 'healthy');
      expect(res.body).toHaveProperty('version', '1.0.0');
      expect(res.body).toHaveProperty('uptime');
    });
  });

  describe('GET /metrics', () => {
    it('should return Prometheus metrics format', async () => {
      const res = await request(app).get('/metrics');
      expect(res.statusCode).toEqual(200);
      expect(res.text).toContain('app_');
    });
  });

  describe('CRUD Endpoints /api/v1/tasks', () => {
    it('should fetch list of tasks', async () => {
      const res = await request(app).get('/api/v1/tasks');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should fetch a single task by ID', async () => {
      const res = await request(app).get('/api/v1/tasks/1');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(1);
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app).get('/api/v1/tasks/999');
      expect(res.statusCode).toEqual(404);
      expect(res.body.success).toBe(false);
    });

    it('should create a new task successfully', async () => {
      const newTask = { title: 'Configure Kubernetes deployment', status: 'pending' };
      const res = await request(app).post('/api/v1/tasks').send(newTask);
      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe(newTask.title);
    });

    it('should return 400 when creating task without title', async () => {
      const res = await request(app).post('/api/v1/tasks').send({});
      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
    });

    it('should delete a task by ID', async () => {
      const res = await request(app).delete('/api/v1/tasks/1');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('404 Handling', () => {
    it('should return 404 for unknown route', async () => {
      const res = await request(app).get('/api/v1/unknown');
      expect(res.statusCode).toEqual(404);
      expect(res.body.message).toBe('API Route not found');
    });
  });
});
