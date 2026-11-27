import "dotenv/config";
import "../src/proxySetup.js";
import { shopifyGraphQL } from "../src/shopify/client.js";

interface PublicationsResponse {
  publications: {
    nodes: { id: string; name: string }[];
  };
}

interface ProductsResponse {
  products: { nodes: { id: string; title: string }[] };
}

interface PublishResponse {
  publishablePublish: {
    userErrors: { field: string[]; message: string }[];
  };
}

async function main() {
  const pubQuery = /* GraphQL */ `
    query Publications {
      publications(first: 10) {
        nodes { id name }
      }
    }
  `;
  const pubData = await shopifyGraphQL<PublicationsResponse>(pubQuery);
  const onlineStore = pubData.publications.nodes.find((p) => p.name === "Online Store");
  if (!onlineStore) throw new Error(`Online Store publication not found among: ${JSON.stringify(pubData.publications.nodes)}`);
  console.log(`Online Store publication id: ${onlineStore.id}`);

  const productsQuery = /* GraphQL */ `
    query Products {
      products(first: 25, query: "status:active") {
        nodes { id title }
      }
    }
  `;
  const productsData = await shopifyGraphQL<ProductsResponse>(productsQuery);

  const publishMutation = /* GraphQL */ `
    mutation Publish($id: ID!, $input: [PublicationInput!]!) {
      publishablePublish(id: $id, input: $input) {
        userErrors { field message }
      }
    }
  `;

  for (const product of productsData.products.nodes) {
    const data = await shopifyGraphQL<PublishResponse>(publishMutation, {
      id: product.id,
      input: [{ publicationId: onlineStore.id }],
    });
    if (data.publishablePublish.userErrors.length) {
      console.error(`  !! ${product.title}: ${JSON.stringify(data.publishablePublish.userErrors)}`);
    } else {
      console.log(`  -> ${product.title} published`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
