import { shopifyGraphQL } from "./client.js";

interface ThemeFileResponse {
  theme: {
    files: {
      nodes: { filename: string; body: { content?: string } }[];
    };
  };
}

export async function getThemeFileContent(themeId: string, filename: string): Promise<string> {
  const query = /* GraphQL */ `
    query ThemeFile($id: ID!, $filenames: [String!]!) {
      theme(id: $id) {
        files(filenames: $filenames, first: 1) {
          nodes {
            filename
            body {
              ... on OnlineStoreThemeFileBodyText { content }
            }
          }
        }
      }
    }
  `;
  const data = await shopifyGraphQL<ThemeFileResponse>(query, { id: themeId, filenames: [filename] });
  const content = data.theme.files.nodes[0]?.body.content;
  if (content === undefined) throw new Error(`Theme file not found or not text: ${filename}`);
  return content;
}

interface UpsertResponse {
  themeFilesUpsert: {
    upsertedThemeFiles: { filename: string }[];
    userErrors: { field: string[]; message: string }[];
  };
}

export async function upsertThemeFile(themeId: string, filename: string, value: string) {
  const mutation = /* GraphQL */ `
    mutation UpsertThemeFiles($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) {
      themeFilesUpsert(themeId: $themeId, files: $files) {
        upsertedThemeFiles { filename }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyGraphQL<UpsertResponse>(mutation, {
    themeId,
    files: [{ filename, body: { type: "TEXT", value } }],
  });
  if (data.themeFilesUpsert.userErrors.length) {
    throw new Error(`themeFilesUpsert error: ${JSON.stringify(data.themeFilesUpsert.userErrors)}`);
  }
  return data.themeFilesUpsert.upsertedThemeFiles;
}

/** Splits the auto-generated comment header Shopify prepends to theme JSON files from the JSON body. */
export function splitThemeJsonHeader(raw: string): { header: string; json: unknown } {
  const braceIndex = raw.indexOf("{");
  const header = raw.slice(0, braceIndex);
  const json = JSON.parse(raw.slice(braceIndex));
  return { header, json };
}

export function joinThemeJson(header: string, json: unknown): string {
  return header + JSON.stringify(json, null, 2);
}
