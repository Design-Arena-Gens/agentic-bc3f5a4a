import { fetchTrendingTopics, uploadToYouTube } from "@/lib/youtube";
import { generateScript } from "@/lib/script";
import { synthesizeSpeechToBlob } from "@/lib/tts";
import { renderSimpleVideo } from "@/lib/shotstack";

export type PipelineResult = {
  topic: string;
  title: string;
  description: string;
  ttsUrl?: string;
  videoUrl?: string;
  youtubeVideoId?: string;
};

export async function runDailyPipeline(): Promise<PipelineResult> {
  const topics = await fetchTrendingTopics();
  const topic = topics[0] || "Daily Trending Highlights";

  const { title, script, description, tags } = await generateScript(topic);

  const ttsUrl = await synthesizeSpeechToBlob(script);

  const videoUrl = await renderSimpleVideo({
    title,
    script,
    audioUrl: ttsUrl,
  });

  const youtubeVideoId = await uploadToYouTube({
    title,
    description,
    tags,
    videoUrl,
  });

  return { topic, title, description, ttsUrl, videoUrl, youtubeVideoId };
}
