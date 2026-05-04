const fs = require("fs");
const path = require("path");

const filePath = path.join("d:/gardening-mangement/Frontend/src/page/Plantation.jsx");
const src = fs.readFileSync(filePath, "utf8");

const match = src.match(/const\s+categories\s*=\s*(\[[\s\S]*?\n\]);\s*\/\*\s*=+\s*FILTER LOGIC/);
if (!match) {
  throw new Error("Could not extract categories array");
}

const arrText = match[1];
const categories = Function(`"use strict"; return (${arrText});`)();

const normalized = [];
for (const cat of categories) {
  const title = cat.title || "Uncategorized";
  const plants = Array.isArray(cat.plants) ? cat.plants : [];

  for (const p of plants) {
    normalized.push({
      title,
      name: p.name || "",
      img: p.img || "",
      price: Number(p.price || 0),
      ph: p.ph || "",
      sunlight: p.sunlight || "",
      watering: p.watering || "",
      soil: p.soil || "",
      maintenance: p.maintenance || "",
      astrology: p.astrology || p.Astrology || "",
      placement: p.placement || p.Placement || "",
      benefits: Array.isArray(p.benefits) ? p.benefits : [],
      stock: Number(p.stock || 25)
    });
  }
}

const outDir = path.join("d:/gardening-mangement/backend/data");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "plantsSeed.json"), JSON.stringify(normalized, null, 2), "utf8");

console.log(`Seed file created with ${normalized.length} plants.`);
