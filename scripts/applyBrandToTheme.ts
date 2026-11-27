import "dotenv/config";
import "../src/proxySetup.js";
import { getThemeFileContent, upsertThemeFile, splitThemeJsonHeader, joinThemeJson } from "../src/shopify/theme.js";

const THEME_ID = "gid://shopify/OnlineStoreTheme/196949934452";

const CREAM = "#faf7f4";
const INK = "#2a2420";
const BORDER = "#e7ded5";
const TERRACOTTA = "#b56a4d";

async function updateColors() {
  const raw = await getThemeFileContent(THEME_ID, "config/settings_data.json");
  const { header, json } = splitThemeJsonHeader(raw);
  const current = (json as any).current;

  current.color_palette = {
    background: CREAM,
    foreground: INK,
    color1: INK,
    color2: BORDER,
  };
  current.palette_primary_button_background = TERRACOTTA;
  current.palette_primary_button_text = CREAM;
  current.palette_primary_button_border = TERRACOTTA;

  await upsertThemeFile(THEME_ID, "config/settings_data.json", joinThemeJson(header, json));
  console.log("Color palette updated: crème + encre + terracotta.");
}

async function updateHero() {
  const raw = await getThemeFileContent(THEME_ID, "templates/index.json");
  const { header, json } = splitThemeJsonHeader(raw);
  const sections = (json as any).sections;
  const heroKey = Object.keys(sections).find((k) => sections[k].type === "hero");
  if (!heroKey) throw new Error("No hero section found in templates/index.json");
  const hero = sections[heroKey];

  const textBlockKey = Object.keys(hero.blocks).find((k) => hero.blocks[k].type === "text");
  const buttonBlockKey = Object.keys(hero.blocks).find((k) => hero.blocks[k].type === "button");
  if (!textBlockKey || !buttonBlockKey) throw new Error("Hero text/button block not found");

  hero.blocks[textBlockKey].settings.text = "<p>Des rituels beauté simples, qui tiennent leurs promesses.</p>";
  hero.blocks[buttonBlockKey].settings.label = "Découvrir la collection";
  hero.settings.background_color = TERRACOTTA;

  await upsertThemeFile(THEME_ID, "templates/index.json", joinThemeJson(header, json));
  console.log("Hero copy + background updated.");
}

async function main() {
  await updateColors();
  await updateHero();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
