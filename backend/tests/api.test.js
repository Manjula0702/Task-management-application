/* eslint-disable no-console */
const assert = require('assert');
const http = require('http');
const request = require('supertest');
const { io: ioClient } = require('socket.io-client');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'taskflow-test-super-secret-jwt-key-123456';
process.env.JWT_EXPIRES_IN = '1d';
process.env.CLIENT_URL = 'http://localhost:5173';

const { connectDB, disconnectDB } = require('../config/db');
const { app, server } = require('../server');
const User = require('../models/User');

let mongoServer;
let baseUrl;
let passed = 0;
let failed = 0;

const runTest = async (name, fn) => {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
  }
};

const waitForSocketEvent = (socket, eventName, timeoutMs = 4000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for socket event "${eventName}"`));
    }, timeoutMs);

    socket.once(eventName, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });

const connectTestSocket = (token) =>
  new Promise((resolve, reject) => {
    const socket = ioClient(baseUrl, {
      auth: { token },
      transports: ['websocket'],
      forceNew: true,
    });

    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error('Socket connection timed out'));
    }, 5000);

    socket.once('connect', () => {
      clearTimeout(timer);
      resolve(socket);
    });

    socket.once('connect_error', (err) => {
      clearTimeout(timer);
      socket.disconnect();
      reject(err);
    });
  });

async function main() {
  console.log('\nStarting TaskFlow Backend Test Suite...\n');

  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await connectDB(mongoUri);

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });

  let userAToken;
  let userBToken;
  let userAId;
  let createdTaskId;
  let overdueTaskId;

  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 2);
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 2);
  const nextWeek = new Date();
  nextWeek.setUTCDate(nextWeek.getUTCDate() + 7);

  // 1. Health Check
  await runTest('GET /api/health returns ok and connected DB', async () => {
    const res = await request(app).get('/api/health');
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.status, 'ok');
    assert.strictEqual(res.body.database, 'connected');
  });

  // 1b. CORS Configuration Check
  await runTest('CORS allows http://localhost:5173 and http://localhost:5174, rejects unknown origins', async () => {
    const res5173 = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');
    assert.strictEqual(res5173.statusCode, 204);
    assert.strictEqual(res5173.headers['access-control-allow-origin'], 'http://localhost:5173');
    assert.strictEqual(res5173.headers['access-control-allow-credentials'], 'true');

    const res5174 = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'http://localhost:5174')
      .set('Access-Control-Request-Method', 'POST');
    assert.strictEqual(res5174.statusCode, 204);
    assert.strictEqual(res5174.headers['access-control-allow-origin'], 'http://localhost:5174');
    assert.strictEqual(res5174.headers['access-control-allow-credentials'], 'true');

    const resBad = await request(app)
      .get('/api/health')
      .set('Origin', 'http://unauthorized.example.com');
    assert.strictEqual(resBad.statusCode, 403);
    assert.strictEqual(resBad.headers['access-control-allow-origin'], undefined);
  });

  // 2. Auth validation
  await runTest('POST /api/auth/register rejects invalid inputs', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });
    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.errors.name);
    assert.ok(res.body.errors.email);
    assert.ok(res.body.errors.password);
  });

  // 3. Register User A
  await runTest('POST /api/auth/register creates User A with hashed password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Johnson',
        email: 'alice@taskflow.test',
        password: 'Password123!',
      });
    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.email, 'alice@taskflow.test');
    assert.strictEqual(res.body.user.password, undefined);
    userAToken = res.body.token;
    userAId = res.body.user.id;

    // Verify password is stored hashed with bcrypt in MongoDB
    const storedUser = await User.findById(userAId).select('+password');
    assert.ok(storedUser);
    assert.notStrictEqual(storedUser.password, 'Password123!');
    assert.ok(storedUser.password.startsWith('$2'));
  });

  // 4. Duplicate registration
  await runTest('POST /api/auth/register rejects duplicate email with 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Clone',
        email: 'ALICE@taskflow.test',
        password: 'Password123!',
      });
    assert.strictEqual(res.statusCode, 409);
    assert.strictEqual(res.body.success, false);
  });

  // 5. Register User B
  await runTest('POST /api/auth/register creates User B', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Bob Smith',
        email: 'bob@taskflow.test',
        password: 'Password123!',
      });
    assert.strictEqual(res.statusCode, 201);
    userBToken = res.body.token;
  });

  // 6. Invalid login credentials
  await runTest('POST /api/auth/login rejects wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@taskflow.test', password: 'WrongPassword' });
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  // 7. Valid login
  await runTest('POST /api/auth/login succeeds with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@taskflow.test', password: 'Password123!' });
    assert.strictEqual(res.statusCode, 200);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.id, userAId);
  });

  // 8. Protected route without token
  await runTest('GET /api/auth/me blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.strictEqual(res.statusCode, 401);
  });

  await runTest('GET /api/tasks blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/tasks');
    assert.strictEqual(res.statusCode, 401);
  });

  // 9. Protected route with valid token
  await runTest('GET /api/auth/me returns authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.user.email, 'alice@taskflow.test');
  });

  // 10. Task validation
  await runTest('POST /api/tasks rejects invalid task payload', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ title: 'X', priority: 'Urgent', status: 'Blocked' });
    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.errors.title);
    assert.ok(res.body.errors.dueDate);
    assert.ok(res.body.errors.priority);
    assert.ok(res.body.errors.status);
  });

  // 11. Create Tasks + Real-time Socket.IO isolation test
  await runTest('Socket.IO rejects unauthenticated connections', async () => {
    let rejected = false;
    try {
      await connectTestSocket('invalid-token');
    } catch (_err) {
      rejected = true;
    }
    assert.strictEqual(rejected, true);
  });

  await runTest('POST /api/tasks creates task and emits real-time event ONLY to owner', async () => {
    const socketA = await connectTestSocket(userAToken);
    const socketB = await connectTestSocket(userBToken);

    let userBReceivedEvent = false;
    socketB.on('task:created', () => {
      userBReceivedEvent = true;
    });

    const eventPromise = waitForSocketEvent(socketA, 'task:created');

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Launch TaskFlow API',
        description: 'Deploy and verify REST endpoints',
        dueDate: tomorrow.toISOString(),
        priority: 'High',
        status: 'In Progress',
        category: 'Development',
      });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.task.title, 'Launch TaskFlow API');
    createdTaskId = res.body.task._id;

    const socketPayload = await eventPromise;
    assert.strictEqual(socketPayload._id, createdTaskId);

    // Wait briefly to confirm User B does NOT receive User A's event
    await new Promise((r) => setTimeout(r, 250));
    assert.strictEqual(userBReceivedEvent, false);

    socketA.disconnect();
    socketB.disconnect();
  });

  // 12. Create additional tasks for stats & filtering
  await runTest('POST /api/tasks creates overdue and completed tasks', async () => {
    const res1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Submit quarterly report',
        description: 'Finance summary PDF',
        dueDate: yesterday.toISOString(),
        priority: 'High',
        status: 'Pending',
        category: 'Work',
      });
    assert.strictEqual(res1.statusCode, 201);
    assert.strictEqual(res1.body.task.isOverdue, true);
    overdueTaskId = res1.body.task._id;

    const res2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Design system review',
        description: 'Verify Tailwind color palette',
        dueDate: nextWeek.toISOString(),
        priority: 'Low',
        status: 'Completed',
        category: 'Design',
      });
    assert.strictEqual(res2.statusCode, 201);
  });

  // 13. Retrieve, filter, search & sort tasks
  await runTest('GET /api/tasks supports status, priority, search, overdue, and sort filters', async () => {
    const allRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(allRes.statusCode, 200);
    assert.strictEqual(allRes.body.count, 3);

    const overdueRes = await request(app)
      .get('/api/tasks?overdue=true')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(overdueRes.body.count, 1);
    assert.strictEqual(overdueRes.body.tasks[0]._id, overdueTaskId);

    const searchRes = await request(app)
      .get('/api/tasks?search=Launch')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(searchRes.body.count, 1);
    assert.strictEqual(searchRes.body.tasks[0].title, 'Launch TaskFlow API');

    const statusRes = await request(app)
      .get('/api/tasks?status=Completed')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(statusRes.body.count, 1);

    const priorityRes = await request(app)
      .get('/api/tasks?priority=High&sort=dueDate_asc')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(priorityRes.body.count, 2);
    assert.strictEqual(priorityRes.body.tasks[0]._id, overdueTaskId);
  });

  // 14. Dashboard Stats
  await runTest('GET /api/tasks/dashboard/stats returns accurate metrics', async () => {
    const res = await request(app)
      .get('/api/tasks/dashboard/stats')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(res.statusCode, 200);
    const { stats } = res.body;
    assert.strictEqual(stats.total, 3);
    assert.strictEqual(stats.pending, 1);
    assert.strictEqual(stats.inProgress, 1);
    assert.strictEqual(stats.completed, 1);
    assert.strictEqual(stats.overdue, 1);
    assert.strictEqual(stats.completionPercentage, 33);
    assert.strictEqual(stats.byPriority.High, 2);
    assert.strictEqual(stats.byPriority.Low, 1);
  });

  // 15. User-specific task authorization
  await runTest('User B cannot view, update, or delete User A tasks (403)', async () => {
    const getRes = await request(app)
      .get(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.strictEqual(getRes.statusCode, 403);

    const putRes = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ status: 'Completed' });
    assert.strictEqual(putRes.statusCode, 403);

    const delRes = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.strictEqual(delRes.statusCode, 403);

    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userBToken}`);
    assert.strictEqual(listRes.body.count, 0);
  });

  // 16. Invalid ObjectId handling
  await runTest('GET /api/tasks/:id rejects invalid ObjectId with 400', async () => {
    const res = await request(app)
      .get('/api/tasks/not-a-valid-id')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(res.statusCode, 400);
  });

  // 17. Update task + verify real-time event and stats update
  await runTest('PUT /api/tasks/:id updates task fields, emits events, and updates stats', async () => {
    const socketA = await connectTestSocket(userAToken);
    const updatedEvent = waitForSocketEvent(socketA, 'task:updated');
    const statsEvent = waitForSocketEvent(socketA, 'stats:updated');

    const res = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ status: 'Completed', priority: 'Medium' });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.task.status, 'Completed');
    assert.strictEqual(res.body.task.priority, 'Medium');

    const socketTask = await updatedEvent;
    assert.strictEqual(socketTask._id, createdTaskId);
    assert.strictEqual(socketTask.status, 'Completed');

    const socketStats = await statsEvent;
    assert.strictEqual(socketStats.completed, 2);
    assert.strictEqual(socketStats.completionPercentage, 67);

    socketA.disconnect();
  });

  // 18. Delete task + verify real-time event and stats update
  await runTest('DELETE /api/tasks/:id deletes task, emits events, and updates stats', async () => {
    const socketA = await connectTestSocket(userAToken);
    const deletedEvent = waitForSocketEvent(socketA, 'task:deleted');
    const statsEvent = waitForSocketEvent(socketA, 'stats:updated');

    const delRes = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(delRes.statusCode, 200);
    assert.strictEqual(delRes.body.id, createdTaskId);

    const socketDeleted = await deletedEvent;
    assert.strictEqual(socketDeleted.id, createdTaskId);

    const socketStats = await statsEvent;
    assert.strictEqual(socketStats.total, 2);
    assert.strictEqual(socketStats.completed, 1);
    assert.strictEqual(socketStats.completionPercentage, 50);

    const getRes = await request(app)
      .get(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.strictEqual(getRes.statusCode, 404);

    socketA.disconnect();
  });

  // Cleanup
  await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
  if (mongoServer) await mongoServer.stop();

  console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(async (err) => {
  console.error('Test suite crashed:', err);
  if (http.Server.prototype.close && server.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  if (mongoServer) await mongoServer.stop();
  process.exit(1);
});
