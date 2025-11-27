import { GoogleGenAI, Type } from "@google/genai";
import { Cube, BlockType } from "../types";
import { nanoid } from "nanoid";

export const generateStructureFromPrompt = async (prompt: string, startPos: [number, number, number]): Promise<Cube[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key found");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemPrompt = `
    You are a Voxel Architect for a Minecraft-like game.
    The user will ask you to build something.
    You must return a JSON object containing a list of blocks to place relative to a starting position (0,0,0).
    Available block types: dirt, grass, glass, wood, log, stone, gold, diamond.
    Do not build structures larger than 10x10x10 blocks to preserve performance.
    
    Format:
    {
      "blocks": [
        { "x": 0, "y": 1, "z": 0, "type": "wood" },
        ...
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            blocks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.INTEGER },
                  y: { type: Type.INTEGER },
                  z: { type: Type.INTEGER },
                  type: { type: Type.STRING },
                },
                required: ["x", "y", "z", "type"]
              }
            }
          }
        }
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];

    const data = JSON.parse(jsonText);
    const newCubes: Cube[] = data.blocks.map((b: any) => ({
      key: nanoid(),
      pos: [startPos[0] + b.x, startPos[1] + b.y, startPos[2] + b.z],
      type: b.type as BlockType,
    }));

    return newCubes;
  } catch (e) {
    console.error("Gemini generation failed", e);
    return [];
  }
};

export const chatWithArchitect = async (history: string[], message: string): Promise<string> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return "API Key missing.";

    const ai = new GoogleGenAI({ apiKey });
    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Simple chat wrapper
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "You are the Architect of this voxel world. You are wise, creative, and helpful. Keep responses concise (under 2 sentences) unless asked for a story.",
        }
    })

    const result = await chat.sendMessage({ message });
    return result.text || "...";
}
