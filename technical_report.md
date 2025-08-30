# Technical Report: AI Agent Implementation with LangChain and Gemini

## Overview

This document provides a comprehensive technical overview of how the AI agent service works, focusing on the integration of LangChain.js with Google's Gemini models, tool calling mechanisms, chain initialization, and response streaming. This service acts as the "brain" of a conversational AI application, processing user queries and orchestrating tool usage.

## Architecture

The LLM Agent Service is a Node.js application built with Express.js that uses LangChain.js to orchestrate conversations with LLMs. The architecture is modular and follows a clear separation of concerns:

1. **Express Server Layer** (`server.js`, `app.js`): Entry point and HTTP server setup
2. **Routing Layer** (`src/routes/`): Defines API endpoints
3. **Controller Layer** (`src/controllers/`): Handles HTTP request validation and orchestration
4. **Service Layer** (`src/services/`): Core business logic implementation
5. **Utility Layer** (`src/utils/`): Helper functions for logging and response streaming
6. **Configuration Layer** (`src/config/`): System prompts and LLM configuration

## LLM Initialization

The service supports multiple LLM providers (currently Gemini and Groq) with provider selection configured in `src/config/config.json`:

```json
{
  "llm_provider": "gemini",
  "gemini": {
    "model": "gemini-2.5-flash"
  },
  "groq": {
    "model": "llama-3.3-70b-versatile"
  }
}
```

The LLM is initialized in `src/services/langchainOrchestrator.js`:

```javascript
initializeModel() {
  const provider = llmConfig.llm_provider;

  if (provider === 'gemini') {
    return new ChatGoogleGenerativeAI({
      apiKey: process.env.GEMINI_API_KEY,
      model: llmConfig.gemini.model,
      streaming: true,
    });
  } else if (provider === 'groq') {
    return new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: llmConfig.groq.model,
      streaming: true,
    });
  } else {
    throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}
```

## Agent Chain Initialization

The agent chain is created using LangChain's `createToolCallingAgent` function, which sets up a specialized agent designed for tool calling:

```javascript
const agent = createToolCallingAgent({
  llm: this.model,
  tools,
  prompt: agentPrompt,
});

const agentExecutor = new AgentExecutor({
  agent,
  tools,
  verbose: false,
});
```

### Prompt Template

The agent uses a sophisticated system prompt defined in `src/config/prompts.js` that includes:

1. Agent persona definition (name, role, industry)
2. Strict rules for tool invocation
3. Response formatting guidelines (XML format)
4. Date/time context
5. Special handling instructions

The prompt is dynamically populated with agent-specific information:

```javascript
const populatedPrompt = SYSTEM_PROMPT
  .replace('{name}', agentConfig.name || '')
  .replace('{industry}', agentConfig.industry || '')
  .replace('{dateTime}', formattedDate)
  .replace('{instructions}', agentConfig.instructions || '')
  .replace('{role}', agentConfig.role || '');

const agentPrompt = ChatPromptTemplate.fromMessages([
  ['system', populatedPrompt],
  ['placeholder', '{chat_history}'],
  ['human', '{input}'],
  ['placeholder', '{agent_scratchpad}'],
]);
```

## Tool System

### Tool Loading

Tools are dynamically loaded at runtime for each agent request by making an API call to an external service:

```javascript
async loadTools(agentId, traceId) {
  let toolConfigs = [];
  const toolApiUrl = `${process.env.TOOL_API_URL}/${agentId}/tools`;
  
  // Fetch tools from external API
  const response = await axios.get(toolApiUrl, {
    headers: {
      env: process.env.NODE_ENV === 'production' ? 'prod' : 'dev',
    },
  });

  // Process tool configurations
  toolConfigs = response.data.data.map(tool => ({
    name: tool.name,
    description: tool.description,
    parameters: tool.toolJson.parameters,
  }));

  // Add the knowledge_tool programmatically
  toolConfigs.push({
    name: 'knowledge_tool',
    description: 'This tool retrieves and returns documents related to user query that will be used to format response. **ALWAYS** use this tool, if no other tool can be used.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The query for the knowledge base',
        },
      },
      required: ['query'],
    },
  });

  // Create DynamicStructuredTool instances
  const tools = toolConfigs.map((config) => {
    const schema = z.object(
      Object.entries(config.parameters.properties).reduce((acc, [key, val]) => {
        acc[key] = z.string().describe(val.description);
        return acc;
      }, {})
    );

    return new DynamicStructuredTool({
      name: config.name,
      description: config.description,
      schema,
      func: async (toolInput) => {
        return toolExecutorClient.executeTool(config.name, toolInput, traceId, agentId);
      },
    });
  });

  return tools;
}
```

### Tool Execution

When a tool is called by the agent, the `func` property of the `DynamicStructuredTool` is executed, which delegates to the `toolExecutorClient`:

```javascript
func: async (toolInput) => {
  return toolExecutorClient.executeTool(config.name, toolInput, traceId, agentId);
}
```

The `toolExecutorClient` makes HTTP requests to a backend service that actually executes the tool logic:

```javascript
async executeTool(toolName, toolInput, traceId, agentId) {
  const backendApiUrl = process.env.BE_SERVICE_ENDPOINT;
  const url = `${backendApiUrl}`;
  const requestBody = {
    toolName,
    toolInput,
    traceId,
  };

  const env = process.env.NODE_ENV === 'production' ? 'prod' : 'dev';
  const headers = {
    agentid: agentId,
    env: env,
    'Content-Type': 'application/json',
  };

  const response = await axios.post(url, requestBody, { headers });
  return response.data;
}
```

## Agent Execution and Streaming

The agent execution uses LangChain's `streamEvents` method to process the conversation and stream responses back to the client:

```javascript
const eventStream = await agentExecutor.streamEvents({
  input: userMessage,
  chat_history: conversationHistory,
}, { version: 'v2' });

let completeResponse = '';
for await (const event of eventStream) {
  const eventType = event.event;

  if (eventType === 'on_chat_model_stream') {
    const chunk = event.data.chunk;
    if (chunk && chunk.content) {
      // Clean the chunk in real-time
      const cleanedChunk = chunk.content.replace(/```xml\n|```/g, "");
      if (cleanedChunk) {
        completeResponse += cleanedChunk;
        streamer.handleChunk(cleanedChunk);
      }
    }
  } else if (eventType === 'on_tool_call') {
    streamer.send('TOOL_CALL', { tool_calls: event.data.tool_calls });
  }
}
```

### Response Streaming

Responses are streamed to the client using Server-Sent Events (SSE) via the `ResponseStreamer` utility:

```javascript
class ResponseStreamer {
  constructor(res, conversationId, agentId) {
    this.res = res;
    this.conversationId = conversationId;
    this.agentId = agentId;
    this.chunkNumber = 0;

    this.res.setHeader('Content-Type', 'text/event-stream');
    this.res.setHeader('Cache-Control', 'no-cache');
    this.res.setHeader('Connection', 'keep-alive');
  }

  send(status, response, chunkProperties = {}) {
    this.chunkNumber++;
    const eventData = {
      status,
      conversationId: this.conversationId,
      agentId: this.agentId,
      response,
      chunkProperties: {
        ...chunkProperties,
        chunkNumber: this.chunkNumber,
        timestamp: Date.now(),
      },
    };
    this.res.write(`data: ${JSON.stringify(eventData)}\n\n`);
  }
}
```

## Key Components in Detail

### 1. LangchainOrchestrator Class

The `LangchainOrchestrator` is the core service that manages the entire agent lifecycle:

```javascript
class LangchainOrchestrator {
  constructor() {
    this.model = this.initializeModel();
  }
  
  // ... methods for model initialization, tool loading, and agent invocation
}
```

### 2. Agent Execution Flow

1. **Request Reception**: Controller receives HTTP request with user message and conversation history
2. **Tool Loading**: Dynamically fetch tools for the specific agent
3. **Agent Configuration**: Fetch agent-specific configuration (persona, instructions)
4. **Prompt Construction**: Build prompt with system instructions and conversation context
5. **Agent Creation**: Initialize agent with LLM, tools, and prompt
6. **Execution**: Run agent with `streamEvents` to process user input
7. **Streaming**: Send responses in real-time via SSE as they're generated
8. **Tool Handling**: Execute external tools when requested by the agent
9. **Response Completion**: Send final completion signal to client

### 3. Tool Calling Mechanism

The agent uses LangChain's structured tool calling capabilities:

1. **Schema Definition**: Each tool has a Zod schema defining its parameters
2. **Dynamic Creation**: Tools are created at runtime from configuration
3. **Execution Delegation**: Tool execution is delegated to external services
4. **Result Integration**: Tool results are fed back to the agent for response generation

## Best Practices and Implementation Details

### Error Handling

The service implements comprehensive error handling at multiple levels:

1. **Controller Level**: Request validation and error catching
2. **Service Level**: Tool loading and execution error handling
3. **Streaming Level**: Proper stream closure on errors

### Logging

A dedicated logging utility provides different log levels (info, error, debug) for monitoring and debugging:

```javascript
const logger = require('../utils/logger');
logger.info('Message');
logger.error('Error', error);
logger.debug('Debug info');
```

### Environment Configuration

The service uses environment variables for configuration:
- `GEMINI_API_KEY`: API key for Gemini models
- `GROQ_API_KEY`: API key for Groq models
- `TOOL_API_URL`: URL for fetching agent tools
- `BE_SERVICE_ENDPOINT`: Endpoint for executing tools
- `PORT`: Server port (defaults to 3111)

## Conclusion

The LLM Agent Service provides a robust framework for building conversational AI applications using LangChain.js and various LLM providers. Its dynamic tool loading system, real-time streaming capabilities, and modular architecture make it flexible and scalable for different use cases. The service properly separates concerns between the "brain" (agent logic) and "hands" (tool execution), allowing for independent development and scaling of each component.