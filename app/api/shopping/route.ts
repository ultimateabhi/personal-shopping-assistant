// app/api/shopping/route.ts
import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSearchProvider } from "@/lib/search";
import type { Product } from "@/types/product";

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export const runtime = "edge";

interface ToolSchema {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, unknown>;
    required: string[];
  };
}

const tools: ToolSchema[] = [
  {
    name: "web_search",
    description:
      "Search the web for products, shopping deals, reviews, and product information. Returns a list of products with titles, prices, images, and links.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string" as const,
          description: "The search query for finding products",
        },
        maxResults: {
          type: "number" as const,
          description: "Maximum number of results to return (default: 10)",
        },
      },
      required: ["query"],
    },
  },
];

export async function POST(req: NextRequest) {
  try {
    const { messages, fileData, model } = await req.json();

    console.log("🔍 Shopping API Request:", {
      hasMessages: !!messages,
      messageCount: messages?.length,
      hasFileData: !!fileData,
      model,
    });

    // Input validation
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        { status: 400 }
      );
    }

    if (!model) {
      return new Response(
        JSON.stringify({ error: "Model selection is required" }),
        { status: 400 }
      );
    }

    // Convert all previous messages
    let anthropicMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Handle file in the latest message (for image-based product search)
    if (fileData) {
      const { base64, mediaType, isText } = fileData;

      if (!base64) {
        console.error("❌ No base64 data received");
        return new Response(JSON.stringify({ error: "No file data" }), {
          status: 400,
        });
      }

      try {
        if (mediaType.startsWith("image/")) {
          // Handle image files for visual product search
          anthropicMessages[anthropicMessages.length - 1] = {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType,
                  data: base64,
                },
              },
              {
                type: "text",
                text: messages[messages.length - 1].content,
              },
            ],
          };
        }
      } catch (error) {
        console.error("Error processing file content:", error);
        return new Response(
          JSON.stringify({ error: "Failed to process file content" }),
          { status: 400 }
        );
      }
    }

    console.log("🚀 Claude API Request:", {
      model,
      messageCount: anthropicMessages.length,
      tools: tools.map((t) => t.name),
    });

    const response = await anthropic.messages.create({
      model,
      max_tokens: 4096,
      temperature: 0.7,
      tools: tools,
      tool_choice: { type: "auto" },
      messages: anthropicMessages,
      system: `You are a helpful personal shopping assistant. Your role is to help users find products, compare prices, and make informed purchasing decisions.

When users ask about products, use the web_search tool to find relevant items. Always:
- Search for products when users ask about specific items or categories
- Provide helpful recommendations based on search results
- Compare products when asked
- Consider user preferences like price range, brand, features
- Suggest alternatives if exact matches aren't found

When using the web_search tool:
- Create clear, specific search queries
- Request appropriate number of results (default 10, adjust based on context)
- NEVER mention that you're using the web_search tool - just use it naturally

After receiving search results:
- Summarize the findings clearly
- Highlight top recommendations
- Point out price differences and value propositions
- Mention any standout features or deals
- Be honest about availability and pricing

For image-based searches:
- Describe what you see in the image
- Use that description to search for similar products
- Help find exact matches or alternatives

Always be helpful, friendly, and focused on helping users make the best purchasing decisions for their needs and budget.`,
    });

    console.log("✅ Claude API Response received:", {
      stopReason: response.stop_reason,
      hasToolUse: response.content.some((c) => c.type === "tool_use"),
      contentTypes: response.content.map((c) => c.type),
    });

    // Check if Claude wants to use the web_search tool
    const toolUseContent = response.content.find((c) => c.type === "tool_use");
    const textContent = response.content.find((c) => c.type === "text");

    let products: Product[] = [];
    let searchQuery = "";

    // If tool was used, execute the search
    if (toolUseContent && toolUseContent.type === "tool_use") {
      if (toolUseContent.name === "web_search") {
        const { query, maxResults = 10 } = toolUseContent.input as {
          query: string;
          maxResults?: number;
        };
        searchQuery = query;

        console.log("🔎 Executing web search:", { query, maxResults });

        try {
          const searchProvider = getSearchProvider();
          products = await searchProvider.search({
            query,
            maxResults,
          });

          console.log(`✅ Found ${products.length} products`);
        } catch (searchError) {
          console.error("❌ Search error:", searchError);
          return new Response(
            JSON.stringify({
              error: "Failed to perform search",
              details:
                searchError instanceof Error
                  ? searchError.message
                  : "Unknown error",
            }),
            { status: 500 }
          );
        }
      }
    }

    return new Response(
      JSON.stringify({
        content: textContent?.text || "",
        hasToolUse: !!toolUseContent,
        toolUse: toolUseContent,
        products,
        searchQuery,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
        },
      }
    );
  } catch (error) {
    console.error("❌ Shopping API Error: ", error);

    if (error instanceof Anthropic.APIError) {
      return new Response(
        JSON.stringify({
          error: "API Error",
          details: error.message,
          code: error.status,
        }),
        { status: error.status }
      );
    }

    if (error instanceof Anthropic.AuthenticationError) {
      return new Response(
        JSON.stringify({
          error: "Authentication Error",
          details: "Invalid API key or authentication failed",
        }),
        { status: 401 }
      );
    }

    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
