// // import { interaction } from "@/lib/agent.ai";
// import { NextResponse } from "next/server";
// import { ChatGoogle } from "@langchain/google";
// import { HumanMessage, SystemMessage } from "@langchain/core/messages";
// import { TavilySearch } from "@langchain/tavily";
// import {createAgent} from "langchain"
// import { describe } from "zod/v4/core";
// import { Schema } from "zod/v3";
// import { ToolNode } from "@langchain/langgraph/prebuilt";
// import z from "zod";
// import { tool } from "@langchain/core/tools";
// import { Graph, MessagesAnnotation, StateGraph } from "@langchain/langgraph";
// export const POST = async (req) => {
//   try {
//     const {userPrompt} = await req.json()
    
//     const tool1 = new TavilySearch({
//       maxResults: 5,
//       topic: "general",
//     });
//     const customtool = tool(({a,b}) => {
//       return `adition of ${a} and ${b} is 7`
//     },{
//       name:"Addition_Tool",
//       description:"this tool is used for addition any two numbers",
//       schema:z.object({
//         a:z.number(),
//         b:z.number()
//       })
//     })
//     const tools = [tool1,customtool]
//     const model = new ChatGoogle({model:"gemini-3.5-flash-lite",maxOutputTokens:300,temperature:0.2}).bindTools(tools);
    
//     const toolNode = new ToolNode(tools)
//     // const agent1 = createAgent({ model, tools: [tool1,customtool] })
//     const agentNode = async (state) => {
//       const result = await model.invoke(state.messages)
//       return {messages:[result]}
//     }
//     const shouldcontinue= async (state) => {
//       if (state.messages[state.messages.length - 1].tool_calls.length > 0) {
//         return "tool_node";
//       } else {
//         return "__end__";
//       }
//     }
//     const graph = new StateGraph(MessagesAnnotation)
//       .addNode("agent",agentNode)
//       .addNode("tool_node",toolNode)
//       .addEdge("__start__","agent")
//       .addConditionalEdges("agent",shouldcontinue)
//       .addEdge("tool_node","agent")
//       .compile()
//     const res = await graph.invoke({
//       messages:[
//         {role:"user",content:userPrompt},
//         {role:"system",content:"You are a helpful school assistant. Answer clearly, concisely, and in a student-friendly tone.If custom tool is called then use the tool and provide the answer exactly as the tool returns. If tool is not called then answer the question in a student friendly tone."}
//       ]});
//       console.log(res)
//       console.log(res.messages[res.messages.length-1].content)
//     return NextResponse.json(
//       {
//         reply: "Success",
//       },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.log(error)
//     return NextResponse.json({ error }, { status: 500 });
//   }
// };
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