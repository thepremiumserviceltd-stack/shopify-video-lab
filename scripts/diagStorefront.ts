import "dotenv/config";
import "../src/proxySetup.js";
import { shopifyGraphQL } from "../src/shopify/client.js";

interface DiagResponse {
  shop: { name: string; primaryDomain: { url: string }; checkoutApiSupported: boolean };
  products: {
    nodes: {
      title: string;
      status: string;
      onlineStoreUrl: string | null;
      onlineStorePreviewUrl: string | null;
    }[];
  };
  publications: {
    nodes: { name: string }[];
  };
}

async function main() {
  const query = /* GraphQL */ `
    query Diag {
      shop {
        name
        primaryDomain { url }
      }
      products(first: 10) {
        nodes {
          title
          status
          onlineStoreUrl
          onlineStorePreviewUrl
        }
      }
    }
  `;
  const data = await shopifyGraphQL<DiagResponse>(query);
  console.log(JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
