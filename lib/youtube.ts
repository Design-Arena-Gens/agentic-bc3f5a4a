import { google } from "googleapis";
import { Readable } from "stream";

const region = process.env.TRENDS_REGION || "US";

export async function fetchTrendingTopics(): Promise<string[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("Missing YOUTUBE_API_KEY");
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("chart", "mostPopular");
  url.searchParams.set("regionCode", region);
  url.searchParams.set("maxResults", "10");
  url.searchParams.set("key", apiKey);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube trends failed: ${res.status}`);
  const data = await res.json();
  const topics: string[] = (data.items || []).map((it: any) => it.snippet?.title).filter(Boolean);
  return topics;
}

export async function uploadToYouTube(params: { title: string; description: string; tags: string[]; videoUrl: string }): Promise<string | undefined> {
  const { title, description, tags, videoUrl } = params;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    console.warn("YouTube upload skipped: missing OAuth credentials");
    return undefined;
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  const fetchRes = await fetch(videoUrl);
  if (!fetchRes.ok || !fetchRes.body) throw new Error("Failed to fetch rendered video");

  const nodeStream = Readable.fromWeb(fetchRes.body as any);

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title,
        description,
        tags,
        categoryId: "22" // People & Blogs
      },
      status: {
        privacyStatus: process.env.YT_PRIVACY || "public",
        selfDeclaredMadeForKids: false
      }
    },
    media: { body: nodeStream as any }
  });

  return response.data.id || undefined;
}
