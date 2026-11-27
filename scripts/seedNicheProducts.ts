import "dotenv/config";
import "../src/proxySetup.js";
import { createProduct, attachImageToProduct } from "../src/shopify/products.js";

// Niche: skincare/beauty-tech (decided in the "Dropshipping niche pour femmes" session).
// Placeholder images only -> swap for real supplier photos once sourcing (CJ Dropshipping/AliExpress) is done.
const PRODUCTS = [
  { title: "Patchs anti-points noirs", role: "produit d'appel" },
  { title: "Gua Sha visage", role: "produit d'appel" },
  { title: "Ice Roller visage", role: "produit d'appel" },
  { title: "Sérum anti-poils incarnés", role: "produit cœur" },
  { title: "Bandes blanchissantes dentaires", role: "produit cœur" },
  { title: "Brosse démêlante", role: "produit cœur" },
  { title: "Appareil LED/microcourant", role: "upsell" },
];

function placeholderImageUrl(title: string) {
  const text = encodeURIComponent(title);
  return `https://placehold.co/1024x1024/png?text=${text}`;
}

async function main() {
  for (const p of PRODUCTS) {
    console.log(`Creating "${p.title}" (${p.role})...`);
    const product = await createProduct(p.title, `<p>${p.role} — photo à remplacer une fois le sourcing fait.</p>`);
    await attachImageToProduct(product.id, placeholderImageUrl(p.title));
    console.log(`  -> ${product.id}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
