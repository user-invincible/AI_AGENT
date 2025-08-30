// agentService.js

import {
    loadAgentConfig,
    loadAgentToolsConfig
} from './configLoader.js';
import {
    executeTool
} from './toolExecutor.js';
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

/**
 * Runs the agent workflow using LangChain
 * @param {string} agentName - The name of the agent to run
 * @param {string} query - The user's query
 * @param {Array} previousConversation - The previous conversation history
 * @returns {Promise<Object>} The final response from the agent
 */
export const runAgent = async (agentName, query, previousConversation) => {
    if (!previousConversation) {
        previousConversation = [];
    }

    console.log(`Starting runAgent for agent '${agentName}' with query: ${query}`);

    try {
        // 1. Load agent and tools configuration
        console.log('Loading agent and tools configuration...');
        const agentConfig = loadAgentConfig();
        const agentData = agentConfig[agentName];
        if (!agentData) {
            throw new Error(`Agent '${agentName}' not found`);
        }
        const toolsConfig = loadAgentToolsConfig(agentName);
        console.log('Configuration loaded successfully.');

        // 2. Initialize the LLM
        console.log('Initializing LLM...');
        const llm = new ChatGoogleGenerativeAI({
            apiKey: process.env.GEMINI_API_KEY,
            model: agentData.model,
        });
        console.log('LLM initialized successfully.');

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
                    // The toolExecutor expects the full tool definition, not just the name
                    const toolDefinition = toolsConfig.find(t => t.name === config.name);
                    const result = await executeTool(toolDefinition, toolInput);
                    return JSON.stringify(result);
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
        console.log('Creating LangChain agent and executor...');
        const agent = await createToolCallingAgent({
            llm,
            tools,
            prompt: agentPrompt,
        });

        const agentExecutor = new AgentExecutor({
            agent,
            tools,
            verbose: true, // Set to true for detailed logging of the agent's thoughts and actions
        });
        console.log('Agent and executor created successfully.');

        // 6. Invoke the agent
        console.log('Invoking agent...');
        const result = await agentExecutor.invoke({
            input: query,
            chat_history: previousConversation,
        });
        console.log('Agent invocation completed.');


        // The 'result' object from AgentExecutor contains the final output in the 'output' property.
        // We can also extract which tools were called if needed, but for now, we'll just return the response.
        const finalResponse = {
            final_response: result.output,
            // Note: Capturing total_tools_called and tool_calls is more complex with AgentExecutor
            // as it handles the loop internally. For now, we simplify the response.
            total_tools_called: null, // Or implement a callback handler to count
            tool_calls: null,
        };

        console.log(`Agent '${agentName}' execution completed. Formatted response:`, finalResponse);
        return finalResponse;

    } catch (error) {
        console.error('Error running agent:', error);
        return {
            final_response: `An error occurred while running the agent: ${error.message}`,
            total_tools_called: 0,
            tool_calls: []
        };
    }
};