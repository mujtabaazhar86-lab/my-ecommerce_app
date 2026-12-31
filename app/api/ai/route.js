import { NextResponse } from "next/server";
import { ChatGoogle } from "@langchain/google";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { TavilySearch } from "@langchain/tavily";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { tool } from "@langchain/core/tools";
import z from "zod";

export const POST = async (req) => {
  try {
    const formData = await req.formData();
    const userPrompt = formData.get("userPrompt") || "give me all insights from this given picture. ";
    const image = formData.get("image"); // File | null

    const tool1 = new TavilySearch({ maxResults: 5, topic: "general" });
    const customtool = tool(({ a, b }) => `addition of ${a} and ${b} is ${a + b}`, {
      name: "Addition_Tool",
      description: "Adds any two numbers",
      schema: z.object({ a: z.number(), b: z.number() }),
    });
    const tools = [tool1, customtool];

    const model = new ChatGoogle({
      model: "gemini-3.5-flash", // use a vision-capable model you have access to
      maxOutputTokens: 1000,
      temperature: 0.2,
    }).bindTools(tools);

    // Build the user message (text + optional image)
    const content = [{ type: "text", text: userPrompt }];
    if (image && typeof image !== "string") {
      const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");
      content.push({
        type: "image_url",
        image_url: `data:${image.type};base64,${base64}`,
      });
    }

    const agentNode = async (state) => ({
      messages: [await model.invoke(state.messages)],
    });

    const shouldContinue = (state) => {
      const last = state.messages[state.messages.length - 1];
      return last.tool_calls?.length ? "tool_node" : "__end__";
    };

    const graph = new StateGraph(MessagesAnnotation)
      .addNode("agent", agentNode)
      .addNode("tool_node", new ToolNode(tools))
      .addEdge("__start__", "agent")
      .addConditionalEdges("agent", shouldContinue)
      .addEdge("tool_node", "agent")
      .compile();

    const res = await graph.invoke({
      messages: [
        new SystemMessage("You are a helpful school assistant. Answer clearly, concisely, and in a student-friendly tone. If the Addition_Tool is called, give the answer exactly as the tool returns it."),
        new HumanMessage({ content }),
      ],
    });

    const reply = res.messages[res.messages.length - 1].content;
    return NextResponse.json({ reply }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};