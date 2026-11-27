const apiKey = process.env.RUNWAY_API_KEY;
const apiVersion = process.env.RUNWAY_API_VERSION ?? "2024-11-06";
const baseUrl = "https://api.dev.runwayml.com/v1";

function headers() {
  if (!apiKey) throw new Error("RUNWAY_API_KEY missing from .env");
  return {
    Authorization: `Bearer ${apiKey}`,
    "X-Runway-Version": apiVersion,
    "Content-Type": "application/json",
  };
}

interface CreateTaskResponse {
  id: string;
}

/**
 * Starts an image-to-video generation task from a product photo.
 * promptText steers motion/style (e.g. "slow 360 turntable, studio lighting, clean background").
 */
export async function startImageToVideo(promptImageUrl: string, promptText: string, model = "gen4_turbo") {
  const res = await fetch(`${baseUrl}/image_to_video`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model,
      promptImage: promptImageUrl,
      promptText,
      ratio: "1280:768",
      duration: 5,
    }),
  });
  if (!res.ok) throw new Error(`Runway image_to_video error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as CreateTaskResponse;
  return data.id;
}

interface TaskStatusResponse {
  id: string;
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "THROTTLED";
  output?: string[];
  failure?: string;
}

export async function getTaskStatus(taskId: string): Promise<TaskStatusResponse> {
  const res = await fetch(`${baseUrl}/tasks/${taskId}`, { headers: headers() });
  if (!res.ok) throw new Error(`Runway task status error ${res.status}: ${await res.text()}`);
  return res.json() as Promise<TaskStatusResponse>;
}

/** Polls until the task finishes (succeeds/fails) and returns the output video URL. */
export async function waitForVideo(taskId: string, { intervalMs = 5000, timeoutMs = 5 * 60_000 } = {}): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const task = await getTaskStatus(taskId);
    if (task.status === "SUCCEEDED") {
      const url = task.output?.[0];
      if (!url) throw new Error("Runway task succeeded but returned no output URL");
      return url;
    }
    if (task.status === "FAILED") {
      throw new Error(`Runway task failed: ${task.failure ?? "unknown error"}`);
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`Runway task ${taskId} timed out after ${timeoutMs}ms`);
}

export async function downloadVideo(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed downloading generated video: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
