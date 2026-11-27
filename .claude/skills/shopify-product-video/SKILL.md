---
name: shopify-product-video
description: >
  Generates a short AI marketing video for one or more Shopify products from
  their product photo, using the fal.ai Hailuo 02 model, and can attach the
  result to that product's media gallery on the live store. Use whenever the
  owner asks to generate a product video, make a video for a product, create
  a video ad for a listing, run the video pipeline, or mentions
  shopify-video-lab.
allowed-tools: Bash, Read
---

# Shopify Product Video

Turns a Shopify product photo into a short AI-generated marketing video and,
once approved, publishes it to that product's listing. Wraps the
shopify-video-lab pipeline (Shopify Admin API + fal.ai) — the logic lives in
that repo's code, this skill just drives it safely.

## Step 1 — Confirm the target store and credentials

Run from the shopify-video-lab repo. The Shopify Admin API token and the
fal.ai API key are configured as network credentials on this environment,
not as plain secrets in `.env` — `.env` only needs placeholder values
(`SHOPIFY_STORE_DOMAIN` set to the real store domain, `proxy-injected` for
`SHOPIFY_ADMIN_API_TOKEN` and `FAL_API_KEY`). If a run fails with 401/403,
the credential is missing or wrong on this environment — use
request_credential for that host, never ask the owner to paste a key in
chat.

## Step 2 — Pick the products

Ask the owner: every active product without a video yet, or one named
product? `npm run generate` (no flags) targets every active product and
writes each result to `output/`, without touching the live listing.

## Step 3 — State the cost before generating

fal.ai bills per second of video (about $0.02/s on the default Hailuo 02
Fast model, ~5s per clip, so roughly $0.10 per product — check
`src/video/fal.ts` and fal.ai's current pricing if it has been a while,
rates move). Before running on more than one product, tell the owner the
product count and the estimated total cost, since this spends real money
against their fal.ai balance. This is a spend gate: never skip it for a
bulk run, even a cheap one.

## Step 4 — Generate and report honestly

Run `npm run generate`. For each product, report success with the local
file path, or failure with the real reason from the command's own output
(exhausted fal.ai balance, missing product photo, timeout). Never claim a
video was generated for a product the command reported as failed.

## Step 5 — Gate before publishing to the live store

Generating only writes local files, which is easy to undo. Attaching is
not — it adds media to a live product page customers can see. Before
running `npm run generate -- --attach` (or re-running `--attach` on
products already generated), name exactly which products will get a new
video on their live listing and wait for a yes. Never attach without that
confirmation, including on a rerun.

## What not to do

- **Do not run `--attach` without stating which products it affects** —
  it changes what customers see on the live store.
- **Do not invent a product's video status** — read it from the command's
  own output or from Shopify, never assume it worked.
- **Do not skip the cost gate because the amount seems small** — it is the
  owner's balance, not a rounding error to wave through.

## Reference files

- `../../README.md` (repo root) — environment setup, available npm scripts
- `../../src/video/fal.ts` — the fal.ai model/endpoint currently in use, if
  it needs to change (e.g. a different fal model for higher quality)
