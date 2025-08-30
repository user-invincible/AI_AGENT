// agentService.js

import {
    loadAgentConfig,
    loadAgentToolsConfig
} from './configLoader.js';
import {
    executeTool
} from './toolExecutor.js';
import {
    logger
} from './logger.js';
import {
    ChatGoogleGenerativeAI
} from "@langchain/google-genai";
import {
    ChatPromptTemplate
} from "@langchain/core/prompts";
import {
    AgentExecutor,
    createToolCallingAgent
} from "langchain/agents";
import {
    DynamicStructuredTool
} from "@langchain/core/tools";
import {
    z
} from "zod";

export const runAgent = async (agentName, query, previousConversation) => {
    if (!previousConversation) {
        previousConversation = [];
    }

    logger.info(`Starting agent: ${agentName}`, {
        query
    });

    try {
        // 1. Load agent and tools configuration
        logger.info('Loading agent and tools configuration...');
        const agentConfig = loadAgentConfig();
        const agentData = agentConfig[agentName];
        if (!agentData) {
            throw new Error(`Agent '${agentName}' not found`);
        }
        const toolsConfig = loadAgentToolsConfig(agentName);
        logger.info('Configuration loaded successfully.');

        // 2. Initialize the LLM
        logger.info('Initializing LLM...');
        const llm = new ChatGoogleGenerativeAI({
            apiKey: process.env.GEMINI_API_KEY,
            model: agentData.model,
        });
        logger.info('LLM initialized successfully.');


        // 3. Create DynamicStructuredTool instances from tool configurations
        const tools = toolsConfig.map((config) => {
            const schema = z.object(
                Object.entries(config.toolJson.parameters.properties).reduce((acc, [key, val]) => {
                    acc[key] = z.string().describe(val.description);
                    return acc;
                }, {})
            );

            return new DynamicStructuredTool({
                name: config.name,
                description: config.description,
                schema,
                func: async (toolInput) => {
                    logger.info(`Executing tool: ${config.name}`, {
                        toolInput
                    });
                    const toolDefinition = toolsConfig.find(t => t.name === config.name);
                    const result = await executeTool(toolDefinition, toolInput);
                    logger.info(`Tool execution result for ${config.name}`, {
                        result
                    });
                    return result;
                },
            });
        });

        // 4. Construct the prompt template
        const agentPrompt = ChatPromptTemplate.fromMessages([
            ['system', agentData.prompt_template],
            ['placeholder', '{chat_history}'],
            ['human', '{input}'],
            ['placeholder', '{agent_scratchpad}'],
        ]);

        // 5. Create the agent and agent executor
        logger.info('Creating LangChain agent and executor...');
        const agent = await createToolCallingAgent({
            llm,
            tools,
            prompt: agentPrompt,
        });

        const agentExecutor = new AgentExecutor({
            agent,
            tools,
            verbose: true,
        });
        logger.info('Agent and executor created successfully.');


        // 6. Invoke the agent using streamEvents to capture all events
        logger.info('Invoking agent...');
        const eventStream = await agentExecutor.streamEvents({
            input: query,
            chat_history: previousConversation,
        }, {
            version: 'v2'
        });

        const tool_calls = [];
        let final_response = '';

        for await (const event of eventStream) {
            const eventName = event.event;
            if (eventName === "on_tool_call") {
                tool_calls.push({
                    tool_name: event.data.tool,
                    parameters: event.data.input,
                });
            } else if (eventName === "on_chain_end") {
                if (event.name === 'AgentExecutor') {
                    final_response = event.data.output;
                }
            }
        }
        logger.info('Agent invocation completed.');


        const finalResponse = {
            final_response,
            total_tools_called: tool_calls.length,
            tool_calls,
        };

        logger.info(`Agent '${agentName}' execution completed`, {
            finalResponse
        });
        return finalResponse;

    } catch (error) {
        logger.error('Error running agent', {
            error: error.message,
            stack: error.stack
        });
        return {
            final_response: `An error occurred while running the agent: ${error.message}`,
            total_tools_called: 0,
            tool_calls: []
        };
    }
};