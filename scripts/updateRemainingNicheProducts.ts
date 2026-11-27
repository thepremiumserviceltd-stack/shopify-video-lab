import "dotenv/config";
import "../src/proxySetup.js";
import { updateProductPriceAndDescription } from "../src/shopify/products.js";

function copy({
  hook,
  features,
  repeat,
  share,
}: {
  hook: string;
  features: string[];
  repeat: string;
  share: string;
}) {
  return `
<p><strong>${hook}</strong></p>
<ul>
  ${features.map((f) => `<li>${f}</li>`).join("\n  ")}
</ul>
<p>${repeat}</p>
<p>${share}</p>
`.trim();
}

// id = product gid printed by scripts/seedNicheProducts.ts
const PRODUCTS = [
  {
    id: "gid://shopify/Product/15564072321396",
    title: "Gua Sha visage",
    price: "15.90",
    descriptionHtml: copy({
      hook: "5 minutes le matin pour un visage moins gonflé et des traits plus dessinés.",
      features: ["Quartz rose véritable, prise en main ergonomique", "Draine, raffermit, active la micro-circulation", "S'utilise avec ta crème ou ton sérum habituel"],
      repeat: "Un rituel qu'on garde à vie sur sa table de chevet — pas un geste ponctuel.",
      share: "Le genre d'objet qu'on montre en story parce qu'il est beau autant qu'il marche.",
    }),
  },
  {
    id: "gid://shopify/Product/15564072452468",
    title: "Ice Roller visage",
    price: "17.90",
    descriptionHtml: copy({
      hook: "Visage gonflé, cernes marqués, pores dilatés : la glace règle ça en 2 minutes.",
      features: ["Garde au congélateur, prêt à l'emploi", "Resserre les pores, calme les rougeurs", "Idéal après une courte nuit ou avant une sortie"],
      repeat: "Devient un réflexe quotidien, matin ou soir.",
      share: "Effet \"avant/après\" immédiat et visible, parfait pour une story.",
    }),
  },
  {
    id: "gid://shopify/Product/15564072518004",
    title: "Sérum anti-poils incarnés",
    price: "22.90",
    descriptionHtml: copy({
      hook: "Fini les poils incarnés et les petits boutons rouges après rasage ou épilation.",
      features: ["Formule AHA/BHA douce, exfolie en profondeur", "Apaise les irritations post-épilation", "Peau lisse sans marques ni rougeurs"],
      repeat: "Se termine comme un soin du quotidien — flacon à renouveler chaque mois.",
      share: "Avant/après photo facile à montrer, surtout zone bikini/jambes.",
    }),
  },
  {
    id: "gid://shopify/Product/15564072616308",
    title: "Bandes blanchissantes dentaires",
    price: "21.90",
    descriptionHtml: copy({
      hook: "Un sourire plus blanc en 30 minutes, sans passer par le dentiste.",
      features: ["Pack de 14 traitements (28 bandes)", "Sans peroxyde agressif, sensibilité réduite", "Résultat visible dès la première semaine"],
      repeat: "Pack qui se termine vite si on aime le résultat — rachat naturel.",
      share: "Sourire avant/après = un des visuels les plus partagés du marché beauté.",
    }),
  },
  {
    id: "gid://shopify/Product/15564072714612",
    title: "Brosse démêlante",
    price: "16.90",
    descriptionHtml: copy({
      hook: "Démêler ses cheveux sans tirer ni casser, même mouillés.",
      features: ["Poils souples qui glissent sans accrocher", "Réduit la casse et les frisottis", "Fonctionne sur cheveux secs ou mouillés"],
      repeat: "Objet du quotidien, utilisé matin et soir — remplace la brosse abîmée qu'on a déjà.",
      share: "Test \"démêlage sans douleur\" très efficace en vidéo courte.",
    }),
  },
  {
    id: "gid://shopify/Product/15564072812916",
    title: "Appareil LED/microcourant",
    price: "59.90",
    descriptionHtml: copy({
      hook: "Un soin anti-âge façon institut, à la maison, en 10 minutes.",
      features: ["LED rouge + microcourant pour raffermir et illuminer", "Plusieurs modes selon le besoin (éclat, fermeté, anti-rides)", "Rechargeable, usage illimité"],
      repeat: "Produit d'upsell premium — se vend en complément des soins quotidiens (patchs, sérum).",
      share: "Format \"routine du soir\" très qualitatif pour une vidéo produit.",
    }),
  },
];

async function main() {
  for (const p of PRODUCTS) {
    console.log(`Updating "${p.title}"...`);
    await updateProductPriceAndDescription(p.id, p.price, p.descriptionHtml);
    console.log(`  -> price ${p.price}€, description set`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
