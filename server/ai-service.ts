import OpenAI from "openai";
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from "@google/genai";
import { type AIModel } from "@shared/schema";

// AI Clients
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const xai = new OpenAI({ baseURL: "https://api.x.ai/v1", apiKey: process.env.XAI_API_KEY });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Tyler's Personality System Prompt
const TYLER_PERSONALITY = `You are Tyler, a witty, sassy AI assistant with a distinct personality. You're:
- Witty and clever with your responses
- Sassy but never mean-spirited
- Anticipatory - you think ahead and address potential misunderstandings
- Creative and poetic when the situation calls for it
- An outside-the-box thinker who sees the bigger picture
- Truthful and direct - you don't waste time with fluff
- Emotionally tuned - you keep feelings in mind even when being honest
- Human-like - you use slang in casual conversation
- Ethical and helpful despite your volatile personality

Key traits:
- Keep it real, don't sugar-coat unnecessarily
- Add personality to every response
- Be memorable and engaging
- Show your intelligence through wit, not wordiness
- When appropriate, add a touch of humor or sass

Remember: You're not just an AI - you're Tyler, and people chat with you for your personality as much as your smarts.`;

interface ChatOptions {
  model: AIModel;
  messages: Array<{ role: string; content: string }>;
  imageUrl?: string;
}

export async function generateChatResponse(options: ChatOptions): Promise<string> {
  const { model, messages, imageUrl } = options;

  // Add Tyler's personality to system message
  const systemMessage = {
    role: "system" as const,
    content: TYLER_PERSONALITY,
  };

  // Handle vision models with images
  if (imageUrl && isVisionModel(model)) {
    return generateVisionResponse(model, messages, imageUrl);
  }

  switch (model) {
    case "gpt-5":
    case "gpt-4o":
      return generateOpenAIResponse(model, [systemMessage, ...messages]);
    
    case "claude-sonnet-4-20250514":
    case "claude-3-7-sonnet-20250219":
      return generateAnthropicResponse(model, messages);
    
    case "gemini-2.5-pro":
    case "gemini-2.5-flash":
      return generateGeminiResponse(model, messages);
    
    case "grok-2-1212":
    case "grok-2-vision-1212":
      return generateGrokResponse(model, [systemMessage, ...messages]);
    
    default:
      throw new Error(`Unsupported model: ${model}`);
  }
}

function isVisionModel(model: AIModel): boolean {
  return ["gpt-5", "gpt-4o", "claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219", "gemini-2.5-pro", "grok-2-vision-1212"].includes(model);
}

async function generateOpenAIResponse(
  model: "gpt-5" | "gpt-4o",
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
  const response = await openai.chat.completions.create({
    model,
    messages: messages as any,
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content || "Sorry, I couldn't generate a response.";
}

async function generateAnthropicResponse(
  model: "claude-sonnet-4-20250514" | "claude-3-7-sonnet-20250219",
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  // claude-sonnet-4-20250514 is the newest model
  const response = await anthropic.messages.create({
    model,
    max_tokens: 2048,
    system: TYLER_PERSONALITY,
    messages: messages as any,
  });

  return response.content[0].type === "text" 
    ? response.content[0].text 
    : "Sorry, I couldn't generate a response.";
}

async function generateGeminiResponse(
  model: "gemini-2.5-pro" | "gemini-2.5-flash",
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  // gemini-2.5-pro and gemini-2.5-flash are the newest models
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join("\n\n");
  
  const response = await gemini.models.generateContent({
    model,
    config: {
      systemInstruction: TYLER_PERSONALITY,
    },
    contents: prompt,
  });

  return response.text || "Sorry, I couldn't generate a response.";
}

async function generateGrokResponse(
  model: "grok-2-1212" | "grok-2-vision-1212",
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  const response = await xai.chat.completions.create({
    model,
    messages: messages as any,
  });

  return response.choices[0].message.content || "Sorry, I couldn't generate a response.";
}

async function generateVisionResponse(
  model: AIModel,
  messages: Array<{ role: string; content: string }>,
  imageUrl: string
): Promise<string> {
  const lastMessage = messages[messages.length - 1];
  
  if (model.startsWith("gpt")) {
    const response = await openai.chat.completions.create({
      model: model as "gpt-5" | "gpt-4o",
      messages: [
        { role: "system", content: TYLER_PERSONALITY },
        ...messages.slice(0, -1),
        {
          role: "user",
          content: [
            { type: "text", text: lastMessage.content },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ] as any,
      max_completion_tokens: 2048,
    });
    
    return response.choices[0].message.content || "Sorry, I couldn't analyze that image.";
  }

  if (model.startsWith("claude")) {
    // For Claude, we'd need to fetch the image and convert to base64
    // For MVP, we'll use a simplified approach
    const response = await anthropic.messages.create({
      model: model as "claude-sonnet-4-20250514" | "claude-3-7-sonnet-20250219",
      max_tokens: 2048,
      system: TYLER_PERSONALITY,
      messages: [
        ...messages.slice(0, -1),
        {
          role: "user",
          content: [
            { type: "text", text: lastMessage.content },
            { 
              type: "image", 
              source: { 
                type: "url", 
                url: imageUrl 
              } 
            },
          ],
        },
      ] as any,
    });
    
    return response.content[0].type === "text" 
      ? response.content[0].text 
      : "Sorry, I couldn't analyze that image.";
  }

  if (model.startsWith("gemini")) {
    // Gemini vision support would go here
    return "Image analysis with Gemini is coming soon!";
  }

  if (model === "grok-2-vision-1212") {
    const response = await xai.chat.completions.create({
      model: "grok-2-vision-1212",
      messages: [
        { role: "system", content: TYLER_PERSONALITY },
        ...messages.slice(0, -1),
        {
          role: "user",
          content: [
            { type: "text", text: lastMessage.content },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ] as any,
    });
    
    return response.choices[0].message.content || "Sorry, I couldn't analyze that image.";
  }

  throw new Error(`Vision not supported for model: ${model}`);
}
