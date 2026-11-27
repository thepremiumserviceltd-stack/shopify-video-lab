import "dotenv/config";
import "../src/proxySetup.js";
import { shopifyGraphQL } from "../src/shopify/client.js";

const PRODUCT_ID = "gid://shopify/Product/15564072190324";

const DESCRIPTION_HTML = `
<p><strong>Les points noirs reviennent toujours au même endroit ? On s'en occupe pendant que tu dors.</strong></p>
<ul>
  <li>Hydrocolloïde qui absorbe le sébum en profondeur, la nuit</li>
  <li>Pack de 60 patchs — un usage régulier, pas un geste ponctuel</li>
  <li>Sans parfum, formulé pour peaux sensibles</li>
</ul>
<p>Le résultat avant/après se voit directement sur la peau — le genre de preuve qu'on a envie de montrer.</p>
`.trim();

interface ProductUpdateResponse {
  productUpdate: {
    product: { id: string } | null;
    userErrors: { field: string[]; message: string }[];
  };
}

interface VariantsQueryResponse {
  product: {
    variants: { nodes: { id: string }[] };
  };
}

interface VariantsBulkUpdateResponse {
  productVariantsBulkUpdate: {
    productVariants: { id: string; price: string }[];
    userErrors: { field: string[]; message: string }[];
  };
}

async function main() {
  const updateMutation = /* GraphQL */ `
    mutation UpdateProduct($input: ProductInput!) {
      productUpdate(input: $input) {
        product { id }
        userErrors { field message }
      }
    }
  `;
  const updateData = await shopifyGraphQL<ProductUpdateResponse>(updateMutation, {
    input: { id: PRODUCT_ID, descriptionHtml: DESCRIPTION_HTML },
  });
  if (updateData.productUpdate.userErrors.length) {
    throw new Error(`productUpdate error: ${JSON.stringify(updateData.productUpdate.userErrors)}`);
  }
  console.log("Description updated.");

  const variantsQuery = /* GraphQL */ `
    query Variants($id: ID!) {
      product(id: $id) {
        variants(first: 1) { nodes { id } }
      }
    }
  `;
  const variantsData = await shopifyGraphQL<VariantsQueryResponse>(variantsQuery, { id: PRODUCT_ID });
  const variantId = variantsData.product.variants.nodes[0]?.id;
  if (!variantId) throw new Error("No default variant found");

  const priceMutation = /* GraphQL */ `
    mutation SetPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        productVariants { id price }
        userErrors { field message }
      }
    }
  `;
  const priceData = await shopifyGraphQL<VariantsBulkUpdateResponse>(priceMutation, {
    productId: PRODUCT_ID,
    variants: [{ id: variantId, price: "14.90" }],
  });
  if (priceData.productVariantsBulkUpdate.userErrors.length) {
    throw new Error(`productVariantsBulkUpdate error: ${JSON.stringify(priceData.productVariantsBulkUpdate.userErrors)}`);
  }
  console.log("Price set to 14.90€.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
