Understood. That's a much cleaner and more realistic approach. Treating your existing vector search API as just another tool makes the framework's design more consistent and powerful. The core engine doesn't need to know the *type* of tool, only how to execute it based on the JSON definition.

This simplifies the implementation significantly and reinforces the project's core principle of extensibility.

Here is the revised PRD incorporating your feedback. The main change is in section **FR-6**.

-----

### **PRD: Project AgentCraft**

**Version:** 1.1
**Date:** August 30, 2025

### 1\. Overview 🌐

**Project AgentCraft** is a lightweight, extensible, and API-driven framework for creating and running AI agents. The system allows developers to define agents, equip them with tools via simple JSON configurations, and interact with them through a REST API. The core functionality revolves around using a Large Language Model (LLM) to reason and decide when to use external tools (like web search or a custom knowledge base API) to answer user queries.

The primary goal of this project is to serve as a portfolio piece demonstrating core competencies in AI agent architecture, tool use, and modular integration with external services like RAG APIs.

### 2\. Core Features (Functional Requirements) 🎯

#### FR-1: Dynamic Agent Configuration

The system must allow for the definition of agents through external configuration files, without requiring code changes.

  * A central `agents.json` file will store the core properties of all available agents.
  * The structure for each agent will be:
    ```json
    {
      "research_agent": {
        "prompt_template": "You are a helpful research assistant. You have access to a Google Search tool and a private knowledge base to answer questions.",
        "model": "gemini-1.5-flash"
      }
    }
    ```

-----

#### FR-2: Decoupled Tool Configuration

The tools available to each agent must be defined in separate configuration files, linked by a naming convention.

  * For an agent named `agent_name`, its tools will be defined in a file named `<agent_name>_tools.json`.
  * This file will contain an **array of tool definition objects**.
  * **Example (`research_agent_tools.json`):**
    ```json
    [
      {
        "toolId": "49a4721e-dbd7-4214-b9f3-be98ac8ee74c",
        "name": "google_search",
        "description": "Use this tool to search Google for real-time information, news, or facts.",
        "toolJson": {
                "url": "https://serpapi.com/search.json?engine=google&q=${input.query}&api_key=${env.SERPAPI_API_KEY}",
                "method": "GET",
                "headers":
                {
                    "Accept": "application/json"
                },
                "parameters":
                {
                    "type": "object",
                    "required":
                    [
                        "query"
                    ],
                    "properties":
                    {
                        "query":
                        {
                            "type": "string",
                            "description": "search down for the google search"
                        }
                    }
                }
            } // The full JSON structure for the SERP API
      },
      {
        "toolId": "f7b1c3e0-8a2d-4e9f-8c1a-9b8d7e6f5a4b",
        "name": "property_by_city_and_type",
        "description": "Use this tool to find properties in a specific city. It returns a list of properties of a given type (PBSA or APARTMENT) in the specified city.",
        "toolJson": {
                "url": "https://n8n-g3oe.onrender.com/webhook/get-property-by-city",
                "body":
                {
                    "type": "${input.type}",
                    "cityName": "${input.cityName}"
                },
                "method": "POST",
                "headers":
                {
                    "Accept": "application/json"
                },
                "parameters":
                {
                    "type": "object",
                    "required":
                    [
                        "city",
                        "type"
                    ],
                    "properties":
                    {
                        "city":
                        {
                            "type": "string",
                            "description": "This input takes name of the country user is inquiring about. **MUST** be in small caps."
                        },
                        "type":
                        {
                            "type": "string",
                            "description": "This input takes name of the type of the property user is inquiring about type can **ONLY** have one of two values, 'PBSA' OR 'APARTMENT'. When looking in budget use PBSA, and for good budget use APARTMENT. If none is provide, use PBSA by-default"
                        }
                    }
                }
            } // The JSON definition for your custom vector search API
      }
    ]
    ```

-----

#### FR-3: Agent Interaction API Endpoint

The framework must expose a single, stateless REST API endpoint for interacting with the agents.

  * **Endpoint:** `POST /api/v1/chat`
  * **Request Body:**
    ```json
    {
      "agent_name": "research_agent",
      "query": "What is our company's policy on remote work?",
      "previous_conversation": []
    }
    ```
  * **Success Response (200 OK):**
    ```json
    {
      "final_response": "Our company's remote work policy allows for up to three days per week from home, subject to manager approval.",
      "total_tools_called": 1,
      "tool_calls": [
        {
          "tool_name": "knowledge_base_search",
          "parameters": {
            "query": "remote work policy"
          }
        }
      ]
    }
    ```

-----

#### FR-4: Core Agent Orchestration

The system must be able to orchestrate the entire agent workflow, from receiving a query to producing a final answer.

  * It must dynamically load the agent's prompt and its associated tools based on the `agent_name` from the API request.
  * It must manage the **ReAct (Reason-Act-Observe)** loop using LangChain and the Gemini model.
  * It will pass the tool execution results back to the LLM for final response generation.

-----

#### FR-5: Declarative API Tool Executor

The framework must include a generic executor capable of running **any** tool defined by the declarative `toolJson` format.

  * The executor will parse the `url`, `method`, and `headers`.
  * It will dynamically substitute placeholders like `${input.query}` and `${env.API_KEY}` from the agent's input and system environment variables, respectively.
  * It will execute the HTTP request using a library like **axios**.

-----

#### FR-6: Support for RAG via API Tool (Revised)

The framework will not have a built-in RAG implementation. Instead, it will support RAG functionality by enabling any agent to use an **external vector search API** as a tool.

  * This tool (e.g., `knowledge_base_search`) will be configured just like any other API tool, using the standard `toolJson` format in the agent's tool definition file.
  * The framework remains agnostic to the tool's purpose; it simply executes the defined API call. This makes the system highly modular.

### 3\. System Architecture & Design 🏗️

  * **Technology Stack:** **Node.js**, **Express.js**, **LangChain.js**, **Google Gemini API**, **axios**, **dotenv**.
  * **Configuration Loading:** A dedicated module will be responsible for reading `agents.json` and the corresponding `<agent_name>_tools.json` files from a `/config` directory.
  * **Data Flow:** The data flow remains the same, with the key clarification that the RAG tool is not a special case but a standard call handled by the generic `ToolExecutor`.

### 4\. Non-Functional Requirements (NFRs) ✨

  * **NFR-1: Error Handling:** The `ToolExecutor` must implement robust `try...catch` blocks. API failures or other errors should be returned as a structured error message to the agent, not crash the server.
  * **NFR-2: Logging & Tracing:** The system will log key events, including the start of a request, which agent is being used, every tool call with its parameters, and the final outcome.
  * **NFR-3: Security:** All sensitive keys (GEMINI\_API\_KEY, VECTOR\_DB\_API\_KEY, etc.) must be managed via a `.env` file and must not be hardcoded.
  * **NFR-4: Extensibility:** The primary architectural goal. Adding a new agent or a new API-based tool should **only** require adding JSON configuration files without any changes to the core application code.

### 5\. Out of Scope ❌

  * A graphical user interface (UI).
  * Persistent storage (database) for conversation history or configurations.
  * User authentication or authorization.
  * Any built-in, in-memory RAG pipeline or local document processing.

-----

### 6\. Task Breakdown for Implementation 📋

1.  **Project Setup:**

      * Initialize Node.js project (`npm init`).
      * Install dependencies: `express`, `langchain`, `axios`, `dotenv`.
      * Set up basic Express server (`server.js`) and `.env` file.
      * Create the directory structure.

2.  **Configuration Module:**

      * Create the `/config` directory and the `agents.json` file.
      * Create a `/config/tools` subdirectory.
      * Add initial tool definitions, including `Google Search` and an example `knowledge_base_search` for your RAG API.
      * Write a service to load these configurations.

3.  **API Endpoint:**

      * Create the `POST /api/v1/chat` route.
      * Implement request body validation.

4.  **Tool Executor Service:**

      * Create `tool_executor.js`.
      * Implement the generic logic to parse any `toolJson`, substitute parameters, execute the API call via `axios`, and handle responses/errors.

5.  **Core Agent Service:**

      * Create `agent_service.js` to orchestrate the workflow.
      * Write the logic to instantiate and run the LangChain `AgentExecutor`.
      * Implement the logic to track tool calls and format the final API response.

6.  **Testing & Refinement:**

      * Use a tool like Postman to test the endpoint with various queries targeting different tools.
      * Verify that error handling for failed API calls works as expected.
      * Implement the logging specified in the NFRs.