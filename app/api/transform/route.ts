import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { text, instruction } = await request.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required and must be a string" },
        { status: 400 }
      );
    }

    if (!instruction || typeof instruction !== "string") {
      return NextResponse.json(
        { error: "Instruction is required and must be a string" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured" },
        { status: 500 }
      );
    }

    // Use Gemini 2.5 Flash model
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `You are a text transformation assistant. Follow the instruction exactly and transform the provided text accordingly.

INSTRUCTION: ${instruction}

TEXT TO TRANSFORM:
${text}

IMPORTANT RULES:
1. Return ONLY the transformed text
2. Do not include any explanations, notes, or meta-commentary
3. Do not wrap the response in quotes or any formatting markers
4. Preserve the general formatting structure (paragraphs, line breaks) unless the instruction specifically asks to change it
5. Apply the transformation literally and completely

TRANSFORMED TEXT:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const transformedText = response.text().trim();

    return NextResponse.json({
      success: true,
      transformedText,
    });
  } catch (error) {
    console.error("Transform API error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        error: "Failed to transform text",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
