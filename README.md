# Project AgentCraft

This project is a lightweight, extensible, and API-driven framework for creating and running AI agents. It is built with Node.js, Express, and LangChain, and it uses Google's Gemini models for its core AI capabilities.

## Features

- **Dynamic Agent Configuration**: Define agents and their tools through simple JSON configuration files.
- **Extensible Tool System**: Easily add new tools by defining their API specifications in a JSON file.
- **LangChain Integration**: Leverages LangChain's `createToolCallingAgent` and `AgentExecutor` for robust and scalable agent orchestration.
- **API-Driven**: Interact with agents through a simple REST API.
- **Logging**: A comprehensive logging system is in place to help with debugging and tracing.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Create a `.env` file:**
    Create a `.env` file in the root of the project and add your API keys:
    ```
    GEMINI_API_KEY=your_gemini_api_key1,your_gemini_api_key2,your_gemini_api_key3
    SERPAPI_API_KEY=your_serpapi_key
    DEBUG_MODE=false
    ```

## Usage

### Development Server

To run the server in development mode with auto-restart:

```bash
npm run dev
```

### Production Server

To run the server in production mode:

```bash
npm start
```

### API Endpoint

Interact with the agents via the following REST API endpoint:

`POST /api/v1/chat`

**Example Request Body:**

```json
{
  "agent_name": "research_agent",
  "query": "What is the latest news on AI?",
  "previous_conversation": []
}
```

**Example `curl` Request:**

```bash
curl -X POST http://localhost:4444/api/v1/chat -H "Content-Type: application/json" -d '{"agent_name": "research_agent", "query": "What is the latest news on AI?"}'
```

### Viewing Logs

You can view the application logs by making a GET request to the `/logs` endpoint:

```bash
curl http://localhost:4444/logs
```

## Development

For detailed information about the project's architecture, development process, and a record of all changes, please refer to the following documents:

-   [**DEVELOPMENT_DOCUMENTATION.md**](DEVELOPMENT_DOCUMENTATION.md): A comprehensive record of the project's evolution, including all documented and undocumented changes.
-   [**CHANGELOG.md**](CHANGELOG.md): A detailed log of all changes made in each version.
-   [**PLAN.md**](PLAN.md): The project plan, outlining all tasks and their implementation details.
-   [**PROGRESS.md**](PROGRESS.md): A checklist of all completed tasks.
-   [**PROJECT_LEARNINGS.md**](PROJECT_LEARNINGS.md): A knowledge base of all issues, solutions, and learnings from the development process.