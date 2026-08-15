const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const client = require('prom-client');

const app = express();

// Initialize Prometheus metrics collection
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'app_' });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Metrics collection middleware
app.use((req, res, next) => {
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route ? req.route.path : req.path,
      status_code: res.statusCode
    });
  });
  next();
});

// In-memory data store for demonstration
let tasks = [
  { id: 1, title: 'Setup GitHub Actions CI', status: 'completed' },
  { id: 2, title: 'Integrate Trivy Vulnerability Scanner', status: 'completed' },
  { id: 3, title: 'Deploy on AWS EC2 Free Tier', status: 'in-progress' }
];

// Health Check Endpoint (Used by Docker, AWS Target Groups, Kubernetes)
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// Prometheus Metrics Endpoint (Used for Observability & Grafana)
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// CRUD API Routes
app.get('/api/v1/tasks', (req, res) => {
  res.status(200).json({ success: true, count: tasks.length, data: tasks });
});

app.get('/api/v1/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    return res.status(404).json({ success: false, message: `Task with id ${taskId} not found` });
  }
  res.status(200).json({ success: true, data: task });
});

app.post('/api/v1/tasks', (req, res) => {
  const { title, status } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, message: 'Task title is required' });
  }
  const newTask = {
    id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
    title,
    status: status || 'pending'
  };
  tasks.push(newTask);
  res.status(201).json({ success: true, data: newTask });
});

app.delete('/api/v1/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const initialLength = tasks.length;
  tasks = tasks.filter(t => t.id !== taskId);
  if (tasks.length === initialLength) {
    return res.status(404).json({ success: false, message: `Task with id ${taskId} not found` });
  }
  res.status(200).json({ success: true, message: `Task ${taskId} removed successfully` });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API Route not found' });
});

module.exports = app;
