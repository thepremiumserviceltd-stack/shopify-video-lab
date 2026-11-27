import "dotenv/config";
import "../src/proxySetup.js";
import { shopifyGraphQL } from "../src/shopify/client.js";

interface ThemesResponse {
  themes: {
    nodes: { id: string; name: string; role: string }[];
  };
}

async function main() {
  const query = /* GraphQL */ `
    query Themes {
      themes(first: 10) {
        nodes { id name role }
      }
    }
  `;
  const data = await shopifyGraphQL<ThemesResponse>(query);
  console.log(JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
