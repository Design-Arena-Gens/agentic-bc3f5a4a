import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateScript(topic: string): Promise<{ title: string; script: string; description: string; tags: string[] }>{
  const prompt = `You are a YouTube short creator. Given a trending topic, write a catchy 45-60 second script (about 120-150 words) with a gripping hook in the first sentence, and 3-5 quick facts or insights. End with a punchy closing line. Also provide a concise video title (max 70 chars), a 1-2 sentence description with hashtags, and up to 10 comma-separated tags.\n\nTopic: ${topic}\n\nReturn JSON with keys: title, script, description, tags.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Return only valid JSON with the requested keys." },
      { role: "user", content: prompt }
    ],
    temperature: 0.8,
  });

  const content = completion.choices[0]?.message?.content || "{}";
  let data: any;
  try {
    data = JSON.parse(content);
  } catch {
    // Fallback simple structure
    data = {
      title: `${topic} Explained in 60s`,
      script: `Here are quick highlights about ${topic}...`,
      description: `Quick take on ${topic}. #shorts #trending`,
      tags: ["shorts","trending"],
    };
  }
  const tags = Array.isArray(data.tags) ? data.tags : String(data.tags || "").split(",").map((t: string) => t.trim()).filter(Boolean);
  return { title: String(data.title || `${topic} in 60s`).slice(0, 70), script: String(data.script || `Highlights on ${topic}`), description: String(data.description || `${topic} #shorts`), tags };
}
