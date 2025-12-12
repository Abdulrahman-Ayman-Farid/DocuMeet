import { GoogleGenAI, Type } from "@google/genai";
import { Agenda, UploadedFile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Clean up Base64 string for Gemini (remove data:image/png;base64, prefix)
const cleanBase64 = (data: string) => {
  const parts = data.split(',');
  return parts.length > 1 ? parts[1] : parts[0];
};

export const generateAgenda = async (file: UploadedFile): Promise<Agenda> => {
  const prompt = `
    You are an expert Project Manager and Meeting Facilitator.
    Analyze the provided document and create a structured meeting agenda.
    
    Extract or infer:
    1. A suitable meeting title.
    2. A potential date (or "TBD" if not found).
    3. List of key stakeholders involved.
    4. A brief summary of the document's purpose.
    5. A timeline of agenda items. For each item, estimate a duration, assign a start time (assuming a 9:00 AM start if unspecified), a topic, a brief description, and a likely owner/speaker.

    Return PURE JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: file.mimeType,
            data: cleanBase64(file.data)
          }
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          date: { type: Type.STRING },
          summary: { type: Type.STRING },
          stakeholders: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                startTime: { type: Type.STRING },
                duration: { type: Type.STRING },
                topic: { type: Type.STRING },
                description: { type: Type.STRING },
                owner: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text) as Agenda;
};

export const createChatSession = (file: UploadedFile) => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `
        You are an intelligent assistant embedded in a meeting agenda app.
        The user has uploaded a document. Your job is to answer questions based strictly on this document.
        Be concise, professional, and helpful.
      `,
    },
    history: [
      {
        role: 'user',
        parts: [
          { text: "Here is the document context for our conversation:" },
          {
            inlineData: {
              mimeType: file.mimeType,
              data: cleanBase64(file.data)
            }
          }
        ]
      },
      {
        role: 'model',
        parts: [{ text: "I have analyzed the document. I am ready to answer your questions about the meeting, stakeholders, or topics covered in it." }]
      }
    ]
  });
};
