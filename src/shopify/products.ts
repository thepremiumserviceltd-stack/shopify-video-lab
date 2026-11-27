import { shopifyGraphQL } from "./client.js";

export interface ShopifyProduct {
  id: string;
  title: string;
  description: string;
  featuredImageUrl: string | null;
}

interface ProductsResponse {
  products: {
    nodes: {
      id: string;
      title: string;
      description: string;
      featuredImage: { url: string } | null;
    }[];
  };
}

export async function listProductsNeedingVideo(limit = 25): Promise<ShopifyProduct[]> {
  const query = /* GraphQL */ `
    query ProductsNeedingVideo($limit: Int!) {
      products(first: $limit, query: "status:active") {
        nodes {
          id
          title
          description
          featuredImage { url }
        }
      }
    }
  `;
  const data = await shopifyGraphQL<ProductsResponse>(query, { limit });
  return data.products.nodes.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    featuredImageUrl: n.featuredImage?.url ?? null,
  }));
}

interface StagedUploadResponse {
  stagedUploadsCreate: {
    stagedTargets: { url: string; resourceUrl: string; parameters: { name: string; value: string }[] }[];
    userErrors: { field: string[]; message: string }[];
  };
}

async function createStagedUpload(filename: string, fileSizeBytes: number) {
  const mutation = /* GraphQL */ `
    mutation StagedUpload($input: [StagedUploadInput!]!) {
      stagedUploadsCreate(input: $input) {
        stagedTargets {
          url
          resourceUrl
          parameters { name value }
        }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyGraphQL<StagedUploadResponse>(mutation, {
    input: [
      {
        resource: "VIDEO",
        filename,
        mimeType: "video/mp4",
        fileSize: String(fileSizeBytes),
        httpMethod: "POST",
      },
    ],
  });
  const { stagedTargets, userErrors } = data.stagedUploadsCreate;
  if (userErrors.length) throw new Error(`stagedUploadsCreate error: ${JSON.stringify(userErrors)}`);
  return stagedTargets[0];
}

async function uploadFileToStagedTarget(
  target: { url: string; parameters: { name: string; value: string }[] },
  fileBuffer: Buffer,
  filename: string,
) {
  const form = new FormData();
  for (const p of target.parameters) form.append(p.name, p.value);
  form.append("file", new Blob([new Uint8Array(fileBuffer)]), filename);

  const res = await fetch(target.url, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Staged upload failed ${res.status}: ${await res.text()}`);
}

interface CreateMediaResponse {
  productCreateMedia: {
    media: { id: string; status: string }[];
    mediaUserErrors: { field: string[]; message: string }[];
  };
}

async function attachMediaToProduct(productId: string, originalSource: string, mediaContentType: "VIDEO" | "IMAGE") {
  const mutation = /* GraphQL */ `
    mutation CreateMedia($productId: ID!, $media: [CreateMediaInput!]!) {
      productCreateMedia(productId: $productId, media: $media) {
        media { id status }
        mediaUserErrors { field message }
      }
    }
  `;
  const data = await shopifyGraphQL<CreateMediaResponse>(mutation, {
    productId,
    media: [{ originalSource, mediaContentType }],
  });
  const { mediaUserErrors } = data.productCreateMedia;
  if (mediaUserErrors.length) throw new Error(`productCreateMedia error: ${JSON.stringify(mediaUserErrors)}`);
  return data.productCreateMedia.media[0];
}

/** Uploads a locally generated video and attaches it to the product's media gallery. */
export async function attachVideoToProduct(productId: string, videoBuffer: Buffer, filename = "product-video.mp4") {
  const target = await createStagedUpload(filename, videoBuffer.byteLength);
  await uploadFileToStagedTarget(target, videoBuffer, filename);
  return attachMediaToProduct(productId, target.resourceUrl, "VIDEO");
}

/** Attaches an externally hosted image (Shopify fetches it directly, no staged upload needed). */
export async function attachImageToProduct(productId: string, imageUrl: string) {
  return attachMediaToProduct(productId, imageUrl, "IMAGE");
}

interface CreateProductResponse {
  productCreate: {
    product: { id: string; title: string } | null;
    userErrors: { field: string[]; message: string }[];
  };
}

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

/** Sets a product's marketing copy and price (on its default variant). */
export async function updateProductPriceAndDescription(productId: string, price: string, descriptionHtml: string) {
  const updateMutation = /* GraphQL */ `
    mutation UpdateProduct($input: ProductInput!) {
      productUpdate(input: $input) {
        product { id }
        userErrors { field message }
      }
    }
  `;
  const updateData = await shopifyGraphQL<ProductUpdateResponse>(updateMutation, {
    input: { id: productId, descriptionHtml },
  });
  if (updateData.productUpdate.userErrors.length) {
    throw new Error(`productUpdate error: ${JSON.stringify(updateData.productUpdate.userErrors)}`);
  }

  const variantsQuery = /* GraphQL */ `
    query Variants($id: ID!) {
      product(id: $id) {
        variants(first: 1) { nodes { id } }
      }
    }
  `;
  const variantsData = await shopifyGraphQL<VariantsQueryResponse>(variantsQuery, { id: productId });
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
    productId,
    variants: [{ id: variantId, price }],
  });
  if (priceData.productVariantsBulkUpdate.userErrors.length) {
    throw new Error(`productVariantsBulkUpdate error: ${JSON.stringify(priceData.productVariantsBulkUpdate.userErrors)}`);
  }
}

export async function createProduct(title: string, descriptionHtml: string): Promise<{ id: string; title: string }> {
  const mutation = /* GraphQL */ `
    mutation CreateProduct($input: ProductInput!) {
      productCreate(input: $input) {
        product { id title }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyGraphQL<CreateProductResponse>(mutation, {
    input: { title, descriptionHtml, status: "ACTIVE" },
  });
  const { product, userErrors } = data.productCreate;
  if (userErrors.length) throw new Error(`productCreate error: ${JSON.stringify(userErrors)}`);
  if (!product) throw new Error("productCreate returned no product");
  return product;
}
