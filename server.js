import express from 'express';
import dotenv from 'dotenv';
import { runAgent } from './agentService.js';
import { logger } from './logger.js';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4444;

app.use(express.json());

app.get('/', (req, res) => {
  logger.info('Health check endpoint hit');
  res.send('AgentCraft Framework is running!');
});

app.post('/api/v1/chat', async (req, res) => {
  const { agent_name, query, previous_conversation } = req.body;
  logger.info('Request received for /api/v1/chat', { agent_name, query });

  if (!agent_name || !query) {
    logger.error('Validation Error', { error: 'agent_name and query are required' });
    return res.status(400).json({ error: 'agent_name and query are required' });
  }

  try {
    const result = await runAgent(agent_name, query, previous_conversation);
    logger.info('Agent execution completed', { result });
    res.json(result);
  } catch (error) {
    logger.error('Error in /api/v1/chat', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

app.get('/logs', (req, res) => {
    const logFilePath = path.join(process.cwd(), 'app.log');
    if (fs.existsSync(logFilePath)) {
        const logs = fs.readFileSync(logFilePath, 'utf8');
        res.type('text/plain');
        res.send(logs);
    } else {
        res.status(404).send('Log file not found.');
    }
});

app.listen(PORT, () => {
});