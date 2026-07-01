import { Router } from 'express';
import { Connection } from '../models/Connection.js';
import { authMiddleware } from '../middleware/auth.js';
import { encrypt } from '../utils/crypto.js';
import { testConnection, getSchema } from '../services/dbConnector.js';

const router = Router();
router.use(authMiddleware);

function sanitizeConnection(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  delete obj.passwordEncrypted;
  return obj;
}

router.get('/', async (req, res) => {
  try {
    const connections = await Connection.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ connections: connections.map(sanitizeConnection) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, type, host, port, database, username, password, ssl } = req.body;
    if (!name || !type || !host || !port || !database || !username || !password) {
      return res.status(400).json({ error: 'All connection fields are required' });
    }

    const testConfig = { type, host, port: Number(port), database, username, password, ssl: !!ssl };
    await testConnection(testConfig);

    const connection = await Connection.create({
      userId: req.userId,
      name,
      type,
      host,
      port: Number(port),
      database,
      username,
      passwordEncrypted: encrypt(password),
      ssl: !!ssl,
      lastTestedAt: new Date(),
      lastTestStatus: 'success',
    });

    res.status(201).json({ connection: sanitizeConnection(connection) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/test', async (req, res) => {
  let connection;
  try {
    connection = await Connection.findOne({ _id: req.params.id, userId: req.userId });
    if (!connection) return res.status(404).json({ error: 'Connection not found' });

    await testConnection(connection);
    connection.lastTestedAt = new Date();
    connection.lastTestStatus = 'success';
    await connection.save();

    res.json({ success: true, testedAt: connection.lastTestedAt });
  } catch (err) {
    if (connection) {
      connection.lastTestStatus = 'failed';
      await connection.save();
    }
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id/schema', async (req, res) => {
  try {
    const connection = await Connection.findOne({ _id: req.params.id, userId: req.userId });
    if (!connection) return res.status(404).json({ error: 'Connection not found' });

    const schema = await getSchema(connection);
    res.json({ schema });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await Connection.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Connection not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
