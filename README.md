# Project AgentCraft

This project is a lightweight, extensible, and API-driven framework for creating and running AI agents.

## Setup

1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Create a `.env` file based on `.env.example` and add your API keys.

## Usage

### Development Server (with auto-restart)
```bash
npm run dev
```

### Production Server
```bash
npm start
```

### API Endpoint
Interact with the agents via the REST API endpoint: `POST /api/v1/chat`

Example request body:
```json
{
  "agent_name": "research_agent",
  "query": "What is our company's policy on remote work?",
  "previous_conversation": []
}
```

### Testing with curl
```bash
curl -X POST http://localhost:4444/api/v1/chat -H "Content-Type: application/json" -d '{"agent_name": "research_agent", "query": "What is the capital of France?"}'
```

### Testing the Tool Executor
You can test the tool executor by making a request to the API endpoint. The server logs will show detailed information about the tool execution process, including:
- The tool being executed
- The input parameters
- The final URL and body after placeholder substitution
- The response from the tool

Note that you'll get a 401 Unauthorized error when using the Google search tool because we're using a placeholder API key. To use a real API key, replace `your_serpapi_key_here` in the `.env` file with your actual SerpAPI key.

## Development Documentation

For detailed information about the changes made during development, please refer to [DEVELOPMENT_DOCUMENTATION.md](DEVELOPMENT_DOCUMENTATION.md). This document provides a comprehensive record of all changes, including both documented and undocumented modifications.