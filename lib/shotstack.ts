type RenderParams = {
  title: string;
  script: string;
  audioUrl: string;
};

const SHOTSTACK_API_KEY = process.env.SHOTSTACK_API_KEY || "";
const SHOTSTACK_ENDPOINT = process.env.SHOTSTACK_ENDPOINT || "https://api.shotstack.io/v1"; // or staging endpoint

// Simple audiogram-like render: dark background, big title, subtitles block, with voiceover audio.
export async function renderSimpleVideo({ title, script, audioUrl }: RenderParams): Promise<string> {
  if (!SHOTSTACK_API_KEY) throw new Error("Missing SHOTSTACK_API_KEY");

  const timeline = {
    background: "#0b1020",
    soundtrack: { src: audioUrl, effect: "fadeInFadeOut", volume: 1 },
    tracks: [
      {
        clips: [
          {
            type: "title",
            text: title,
            style: "minimal",
            size: "x-large",
            position: "center",
            offset: { x: 0, y: 0.25 },
            length: 6
          }
        ]
      },
      {
        clips: [
          {
            type: "title",
            text: script.length > 400 ? script.slice(0, 400) + "?" : script,
            style: "minimal",
            size: "small",
            position: "center",
            offset: { x: 0, y: -0.05 },
            length: 60
          }
        ]
      }
    ]
  };

  const output = {
    format: "mp4",
    resolution: "sd",
    fps: 30,
    aspectRatio: "portrait"
  };

  const body = { timeline, output }; // Shotstack will match length to soundtrack

  const res = await fetch(`${SHOTSTACK_ENDPOINT}/render`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": SHOTSTACK_API_KEY,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Shotstack create failed: ${res.status} ${txt}`);
  }
  const data = await res.json();
  const id = data.response?.id || data.id;
  if (!id) throw new Error("Shotstack job id missing");

  // Poll for completion
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const poll = await fetch(`${SHOTSTACK_ENDPOINT}/render/${id}`, {
      headers: { "x-api-key": SHOTSTACK_API_KEY }
    });
    const pollData = await poll.json();
    const status = pollData.response?.status || pollData.status;
    if (status === "done") {
      const url = pollData.response?.url || pollData.url;
      if (!url) throw new Error("Shotstack url missing");
      return url;
    }
    if (status === "failed") throw new Error("Shotstack render failed");
  }
  throw new Error("Shotstack render timed out");
}
