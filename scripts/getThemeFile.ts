import "dotenv/config";
import "../src/proxySetup.js";
import { shopifyGraphQL } from "../src/shopify/client.js";

const THEME_ID = "gid://shopify/OnlineStoreTheme/196949934452";
const filename = process.argv[2];
if (!filename) {
  console.error("Usage: tsx scripts/getThemeFile.ts <filename>");
  process.exit(1);
}

interface FilesResponse {
  theme: {
    files: {
      nodes: {
        filename: string;
        body: { content?: string; __typename: string };
      }[];
    };
  };
}

async function main() {
  const query = /* GraphQL */ `
    query ThemeFile($id: ID!, $filenames: [String!]!) {
      theme(id: $id) {
        files(filenames: $filenames, first: 5) {
          nodes {
            filename
            body {
              __typename
              ... on OnlineStoreThemeFileBodyText { content }
            }
          }
        }
      }
    }
  `;
  const data = await shopifyGraphQL<FilesResponse>(query, { id: THEME_ID, filenames: [filename] });
  for (const f of data.theme.files.nodes) {
    console.log(`=== ${f.filename} (${f.body.__typename}) ===`);
    console.log(f.body.content ?? "(binary)");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
