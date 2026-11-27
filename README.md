# shopify-video-lab

Génère une courte vidéo marketing IA (Runway) pour chaque produit Shopify, à partir de sa photo,
et peut l'attacher directement à la fiche produit.

## Ce qu'il faut créer toi-même (hors de ce repo)

### 1. Boutique Shopify + app personnalisée
1. Crée une boutique Shopify (essai gratuit sur shopify.com, ou un compte Partner + "development store" si tu veux rester gratuit pendant le dev).
2. Dans l'admin : **Paramètres > Apps et canaux de vente > Développer des apps > Créer une app**.
3. Dans l'app créée, onglet **Configuration** > Admin API : active les scopes :
   - `read_products`, `write_products`
   - `read_files`, `write_files` (upload des vidéos)
4. Installe l'app sur ta boutique, puis récupère le **jeton d'accès Admin API** (commence par `shpat_...`) — il ne s'affiche qu'une fois.
5. Mets dans `.env` :
   - `SHOPIFY_STORE_DOMAIN=ta-boutique.myshopify.com`
   - `SHOPIFY_ADMIN_API_TOKEN=shpat_...`

### 2. Compte Runway (génération vidéo IA)
1. Crée un compte sur https://runwayml.com puis active l'accès API sur https://dev.runwayml.com (facturé au crédit, à la seconde de vidéo générée).
2. Génère une clé API et mets-la dans `.env` :
   - `RUNWAY_API_KEY=key_...`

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
  video/runway.ts        -> lancer une génération image->vidéo, attendre le résultat
  pipeline/generateProductVideo.ts -> enchaîne les deux par produit
  cli.ts                  -> point d'entrée
```

## À vérifier avant la première exécution

Les endpoints Runway (`model`, `X-Runway-Version`) évoluent : vérifie-les sur
https://docs.dev.runwayml.com/api avant un premier run si des erreurs 4xx apparaissent.
