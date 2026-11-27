const apiKey = process.env.FAL_API_KEY;
// Cheapest tier as of writing: ~$0.02/s at 512p. Swap for
// "fal-ai/minimax/hailuo-02/standard/image-to-video" (768p, pricier) if quality isn't enough.
const model = process.env.FAL_MODEL ?? "fal-ai/minimax/hailuo-02-fast/image-to-video";
const baseUrl = `https://queue.fal.run/${model}`;

function headers() {
  if (!apiKey) throw new Error("FAL_API_KEY missing from .env");
  return {
    Authorization: `Key ${apiKey}`,
    "Content-Type": "application/json",
  };
}

interface SubmitResponse {
  request_id: string;
  status_url: string;
  response_url: string;
}

export async function startImageToVideo(imageUrl: string, prompt: string): Promise<SubmitResponse> {
  const res = await fetch(baseUrl, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ image_url: imageUrl, prompt }),
  });
  if (!res.ok) throw new Error(`fal.ai submit error ${res.status}: ${await res.text()}`);
  return res.json() as Promise<SubmitResponse>;
}

interface StatusResponse {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED";
}

interface ResultResponse {
  video?: { url: string };
  error?: string;
}

/** Polls fal.ai until the job completes and returns the generated video's URL. */
export async function waitForVideo(
  job: SubmitResponse,
  { intervalMs = 5000, timeoutMs = 5 * 60_000 } = {},
): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const statusRes = await fetch(job.status_url, { headers: headers() });
    if (!statusRes.ok) throw new Error(`fal.ai status error ${statusRes.status}: ${await statusRes.text()}`);
    const status = (await statusRes.json()) as StatusResponse;

    if (status.status === "COMPLETED") {
      const resultRes = await fetch(job.response_url, { headers: headers() });
      if (!resultRes.ok) throw new Error(`fal.ai result error ${resultRes.status}: ${await resultRes.text()}`);
      const result = (await resultRes.json()) as ResultResponse;
      if (result.error || !result.video?.url) {
        throw new Error(`fal.ai job failed: ${result.error ?? "no video in response"}`);
      }
      return result.video.url;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`fal.ai job ${job.request_id} timed out after ${timeoutMs}ms`);
}

export async function downloadVideo(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed downloading generated video: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
