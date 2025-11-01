import OpenAI from "openai";
import { put } from "@vercel/blob";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function synthesizeSpeechToBlob(text: string): Promise<string> {
  const voice = process.env.TTS_VOICE || "alloy"; // OpenAI tts voice
  const response = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice,
    input: text,
    format: "mp3",
  } as any);

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const blob = await put(`tts-${Date.now()}.mp3`, buffer, {
    access: "public",
    contentType: "audio/mpeg",
  });
  return blob.url;
}
