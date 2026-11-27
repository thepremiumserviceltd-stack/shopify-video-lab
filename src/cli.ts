import "dotenv/config";
import "./proxySetup.js";
import { listProductsNeedingVideo } from "./shopify/products.js";
import { generateProductVideo } from "./pipeline/generateProductVideo.js";

async function main() {
  const attach = process.argv.includes("--attach");

  const products = await listProductsNeedingVideo();
  if (products.length === 0) {
    console.log("No active products found.");
    return;
  }

  for (const product of products) {
    console.log(`Generating video for "${product.title}"...`);
    try {
      const result = await generateProductVideo(product, { attachToShopify: attach });
      console.log(`  -> saved to ${result.localVideoPath}`);
      if (result.attachedMediaId) console.log(`  -> attached to Shopify as media ${result.attachedMediaId}`);
    } catch (err) {
      console.error(`  !! failed: ${(err as Error).message}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
