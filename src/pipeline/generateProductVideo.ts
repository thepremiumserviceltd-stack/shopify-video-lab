import { writeFile, mkdir } from "node:fs/promises";
import { ShopifyProduct, attachVideoToProduct } from "../shopify/products.js";
import { startImageToVideo, waitForVideo, downloadVideo } from "../video/runway.js";

const DEFAULT_PROMPT =
  "smooth slow turntable shot of the product, studio lighting, clean background, subtle camera push-in";

export interface GenerateResult {
  product: ShopifyProduct;
  localVideoPath: string;
  attachedMediaId?: string;
}

/**
 * Full per-product flow: generate a short AI video from the product's featured image,
 * save it locally, then (optionally) attach it to the product's media gallery on Shopify.
 */
export async function generateProductVideo(
  product: ShopifyProduct,
  { attachToShopify = false, outDir = "output" }: { attachToShopify?: boolean; outDir?: string } = {},
): Promise<GenerateResult> {
  if (!product.featuredImageUrl) {
    throw new Error(`Product ${product.title} has no featured image to animate`);
  }

  const prompt = `${DEFAULT_PROMPT}. Product: ${product.title}.`;
  const taskId = await startImageToVideo(product.featuredImageUrl, prompt);
  const videoUrl = await waitForVideo(taskId);
  const videoBuffer = await downloadVideo(videoUrl);

  await mkdir(outDir, { recursive: true });
  const localVideoPath = `${outDir}/${product.id.split("/").pop()}.mp4`;
  await writeFile(localVideoPath, videoBuffer);

  let attachedMediaId: string | undefined;
  if (attachToShopify) {
    const media = await attachVideoToProduct(product.id, videoBuffer);
    attachedMediaId = media.id;
  }

  return { product, localVideoPath, attachedMediaId };
}
