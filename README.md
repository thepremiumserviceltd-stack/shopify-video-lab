# shopify-video-lab

Génère une courte vidéo marketing IA (fal.ai / MiniMax Hailuo 02) pour chaque produit Shopify,
à partir de sa photo, et peut l'attacher directement à la fiche produit.

Coût : ~0,02 $/seconde de vidéo générée (le moins cher du marché), aucun abonnement — tu ne
paies qu'à l'usage. La boutique elle-même est gratuite via un development store (voir ci-dessous).

## Ce qu'il faut créer toi-même (hors de ce repo)

### 1. Boutique Shopify (gratuite) + app personnalisée
1. Crée un compte **Shopify Partner** (gratuit) sur https://partners.shopify.com.
2. Dans le dashboard Partner : **Stores > Add store > Development store** (gratuit, illimité dans le temps, pour builder/tester — tu ne passeras au plan payant que le jour où tu veux vraiment vendre en live).
3. Dans l'admin de ce store : **Paramètres > Apps et canaux de vente > Développer des apps > Créer une app**.
4. Dans l'app créée, onglet **Configuration** > Admin API : active les scopes :
   - `read_products`, `write_products`
   - `read_files`, `write_files` (upload des vidéos)
5. Installe l'app sur le store, puis récupère le **jeton d'accès Admin API** (commence par `shpat_...`) — il ne s'affiche qu'une fois.
6. Mets dans `.env` :
   - `SHOPIFY_STORE_DOMAIN=ta-boutique.myshopify.com`
   - `SHOPIFY_ADMIN_API_TOKEN=shpat_...`

### 2. Compte fal.ai (génération vidéo IA, le moins cher)
1. Crée un compte sur https://fal.ai (souvent quelques dollars de crédit offerts à l'inscription).
2. Dashboard > **Keys** : génère une clé API.
3. Mets dans `.env` :
   - `FAL_API_KEY=...`

Copie `.env.example` vers `.env` et remplis les deux sections ci-dessus.

## Installation

```bash
npm install
```

## Utilisation

Génère les vidéos pour tous les produits actifs, sans les attacher à Shopify (juste sauvegardées dans `output/`) :

```bash
npm run generate
```

Génère ET attache directement chaque vidéo à la fiche produit Shopify correspondante :

```bash
npm run generate -- --attach
```

## Structure

```
src/
  shopify/client.ts     -> client GraphQL Admin API
  shopify/products.ts   -> lister les produits, uploader/attacher une vidéo
  video/fal.ts            -> lancer une génération image->vidéo sur fal.ai, attendre le résultat
  pipeline/generateProductVideo.ts -> enchaîne les deux par produit
  cli.ts                  -> point d'entrée
```

## À vérifier avant la première exécution

Le schéma d'entrée exact du modèle (`image_url`, `prompt`, durée...) peut varier :
vérifie sur https://fal.ai/models/fal-ai/minimax/hailuo-02-fast/image-to-video avant un
premier run si des erreurs 4xx apparaissent. Tu peux aussi changer de modèle via la variable
`FAL_MODEL` dans `.env` (ex: `fal-ai/minimax/hailuo-02/standard/image-to-video` pour plus de
qualité en 768p, un peu plus cher).
