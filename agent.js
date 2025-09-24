import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

async function main() {
    const model = new ChatGroq({
        apiKey: process.env.GROQ_API_KEY, // Get API key from environment variable
        model: "openai/gpt-oss-120b",
        temperature: 0,
    });

    const search = new TavilySearch({
        maxResults: 2,
        topic: "general",
    });

    const calendarEvents = tool(
        async ({ query }) => {
            return JSON.stringify([
                { title: "Team Meeting", date: "2025-09-22", time: "10:00 AM" },
            ]);
        },
        {
            name: "get-calendar-events",
            description: "Call to check calendar for meetings.",
            schema: z.object({
                query: z.string().describe("The query to use in your calendar event search."),
            }),
        }
    );


    const agent = createReactAgent({
        llm: model,
        tools: [search, calendarEvents],
    });

    const result = await agent.invoke({
        messages: [{
            role: "user",
            content: "Hey, do i have any meeting today?",
        }]
    });

    console.log("Assistant", result.messages[result.messages.length - 1].content);
    // console.log("result", result);
}

main();