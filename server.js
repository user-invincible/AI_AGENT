import express from 'express';
import dotenv from 'dotenv';
import { runAgent } from './agentService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4444;

app.use(express.json());

app.get('/', (req, res) => {
  console.log('GET / - Health check endpoint hit');
  res.send('AgentCraft Framework is running!');
});

app.post('/api/v1/chat', async (req, res) => {
  console.log('POST /api/v1/chat - Request received');
  const { agent_name, query, previous_conversation } = req.body;
  console.log(`Request Body - agent_name: ${agent_name}, query: ${query}, previous_conversation:`, previous_conversation);

  if (!agent_name || !query) {
    console.log('Validation Error: agent_name and query are required');
    return res.status(400).json({ error: 'agent_name and query are required' });
  }

  try {
    console.log(`Running agent '${agent_name}' with query: ${query}`);
    const result = await runAgent(agent_name, query, previous_conversation);
    console.log(`Agent '${agent_name}' execution completed. Response:`, result);
    res.json(result);
  } catch (error) {
    console.error('Error in /api/v1/chat:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});