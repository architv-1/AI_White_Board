import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, Schema } from '@google/genai';

export async function POST(req: NextRequest) {
    try {
        const { userInput, type, systemprompt } = await req.json()
        if (!userInput || !String(userInput).trim()) {
            return NextResponse.json(
                { success: false, error: 'Prompt userInput is required' },
                { status: 400 }
            )
        }

        const apiKey = (process.env.GEMINI_API_KEY || '').trim()
        if (!apiKey) {
            return NextResponse.json(
                { success: false, error: 'GEMINI_API_KEY is not configured' },
                { status: 500 }
            )
        }

        const ai = new GoogleGenAI({ apiKey })

        const finalPrompt = `${systemprompt || ''} User Request : ${userInput}
CANVAS GENERATION RULES:
Create a professional ${type || 'diagram'}.
Every element must contain:
- unique id
- type (ONLY one of: "rectangle", "diamond", "ellipse", "text", "line")
- x (integer coordinate)
- y (integer coordinate)
- width (integer, e.g. 160 to 260 for nodes)
- height (integer, e.g. 60 to 100 for nodes)
Include concise, readable "text" directly inside each shape/button/input/node (1-6 words max) instead of creating separate overlapping "text" elements on top of shapes.
For standalone "text" elements, "x" must always be the top-left coordinate of the text box with "width" matching its container area (never a center x coordinate).
Keep all child UI elements inside parent container bounds with at least 16px horizontal padding.
Keep the diagram clean and compact (around 5 to 18 elements).
Use appropriate:
- backgroundColor
- strokeColor
- textColor (ensure high contrast against backgroundColor, e.g. #ffffff on dark/blue fills, #1e293b on light/white fills)
- strokeWidth
- fillStyle
- roughness
- opacity
- font settings (fontSize, fontFamily, textAlign, verticalAlign)
Use valid hex colors (e.g. #dbeafe, #2563eb, #ffffff, #1e293b).
Avoid overlapping elements and keep at least 60px spacing between nodes.
Connections must reference valid element IDs in "from" and "to".
Return compact JSON with integer numbers only. Do not include markdown.`

        const models = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']
        let diagramResult: any = null
        let lastError: any = null

        for (const model of models) {
            try {
                const response = await ai.models.generateContent({
                    model,
                    contents: finalPrompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: responseSchema,
                    },
                })

                const rawText = (response?.text || '')
                    .trim()
                    .replace(/^```json\s*/i, '')
                    .replace(/^```\s*/i, '')
                    .replace(/\s*```$/i, '')
                    .trim()

                if (!rawText) {
                    throw new Error(`Empty response from ${model}`)
                }

                const parsed = JSON.parse(rawText)
                if (!parsed || !Array.isArray(parsed.elements)) {
                    throw new Error(`Invalid diagram structure from ${model}`)
                }

                diagramResult = parsed
                break
            } catch (err: any) {
                lastError = err
                console.warn(`Model ${model} failed (${err?.status || err?.message}), trying fallback...`)
            }
        }

        if (!diagramResult) {
            throw lastError || new Error('Failed to generate diagram from AI model')
        }

        return NextResponse.json({
            success: true,
            diagramResult,
        })
    } catch (error: any) {
        console.error('Error in /api/ai:', error)
        return NextResponse.json(
            { success: false, error: error?.message || 'Failed to generate diagram' },
            { status: 500 }
        )
    }
}

const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING,
        },
        width: {
            type: Type.INTEGER,
        },
        height: {
            type: Type.INTEGER,
        },
        elements: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: {
                        type: Type.STRING,
                    },
                    type: {
                        type: Type.STRING,
                        enum: ["rectangle", "diamond", "ellipse", "text", "line"],
                    },
                    x: {
                        type: Type.INTEGER,
                    },
                    y: {
                        type: Type.INTEGER,
                    },
                    width: {
                        type: Type.INTEGER,
                    },
                    height: {
                        type: Type.INTEGER,
                    },
                    text: {
                        type: Type.STRING,
                    },
                    strokeColor: {
                        type: Type.STRING,
                    },
                    backgroundColor: {
                        type: Type.STRING,
                    },
                    textColor: {
                        type: Type.STRING,
                    },
                    strokeWidth: {
                        type: Type.INTEGER,
                    },
                    strokeStyle: {
                        type: Type.STRING,
                        enum: ["solid", "dashed", "dotted"],
                    },
                    fillStyle: {
                        type: Type.STRING,
                        enum: ["solid", "hachure", "cross-hatch"],
                    },
                    roughness: {
                        type: Type.INTEGER,
                    },
                    opacity: {
                        type: Type.INTEGER,
                    },
                    textAlign: {
                        type: Type.STRING,
                        enum: ["left", "center", "right"],
                    },
                    verticalAlign: {
                        type: Type.STRING,
                        enum: ["top", "middle", "bottom"],
                    },
                    roundness: {
                        type: Type.INTEGER,
                    },
                    fontSize: {
                        type: Type.INTEGER,
                    },
                    fontFamily: {
                        type: Type.INTEGER,
                    },
                },
                required: [
                    "id",
                    "type",
                    "x",
                    "y",
                    "width",
                    "height",
                ],
            },
        },
        connections: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: {
                        type: Type.STRING,
                    },
                    from: {
                        type: Type.STRING,
                    },
                    to: {
                        type: Type.STRING,
                    },
                    label: {
                        type: Type.STRING,
                    },
                    strokeColor: {
                        type: Type.STRING,
                    },
                    strokeWidth: {
                        type: Type.INTEGER,
                    },
                    strokeStyle: {
                        type: Type.STRING,
                        enum: ["solid", "dashed", "dotted"],
                    },
                },
                required: [
                    "from",
                    "to",
                ],
            },
        },
    },
    required: [
        "elements",
    ],
}