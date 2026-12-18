/**
 * Downloads 32 real, labeled waste photographs (4 per class across 8 groups / 7 EcoSort categories)
 * from the open `indu22/Waste_classification` dataset on Hugging Face into `eval/images/`
 * and writes `eval/dataset.json` for `npm run eval`.
 */
import fs from "node:fs";
import path from "node:path";

const DATASET = "indu22/Waste_classification";
const TARGET_PER_LABEL = 4;

// HF ClassLabel indices for indu22/Waste_classification:
// 0:Battery, 1:Biological, 2:Cardboard, 3:Clothes, 4:Glass, 5:Metal, 6:Paper, 7:Plastic, 8:Shoes, 9:Trash
const LABEL_TO_ECOSORT = {
  0: { hfName: "Battery", category: "ewaste", prefix: "ewaste" },
  1: { hfName: "Biological", category: "organic", prefix: "organic" },
  2: { hfName: "Cardboard", category: "paper", prefix: "cardboard" },
  4: { hfName: "Glass", category: "glass", prefix: "glass" },
  5: { hfName: "Metal", category: "metal", prefix: "metal" },
  6: { hfName: "Paper", category: "paper", prefix: "paper" },
  7: { hfName: "Plastic", category: "plastic", prefix: "plastic" },
  9: { hfName: "Trash", category: "general", prefix: "general" },
};

async function main() {
  const imagesDir = path.resolve("eval/images");
  fs.mkdirSync(imagesDir, { recursive: true });

  // Get dataset split size first
  const sizeRes = await fetch(
    `https://datasets-server.huggingface.co/size?dataset=${encodeURIComponent(DATASET)}`
  );
  const sizeData = await sizeRes.json();
  const numRows = sizeData?.size?.splits?.[0]?.num_rows || 15000;
  console.log(`Dataset ${DATASET} has ${numRows} rows.`);

  // The dataset is sorted by class folder, so probing ~30 evenly spaced offsets hits every class!
  const collected = new Map(); // labelIndex -> array of { src }
  const neededLabels = Object.keys(LABEL_TO_ECOSORT).map(Number);

  const probes = 32;
  for (let p = 0; p < probes; p++) {
    const allDone = neededLabels.every(
      (lbl) => (collected.get(lbl)?.length || 0) >= TARGET_PER_LABEL
    );
    if (allDone) break;

    const offset = Math.floor((p / probes) * Math.max(1, numRows - 20));
    const url =
      `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(DATASET)}` +
      `&config=default&split=train&offset=${offset}&length=12`;

    const res = await fetch(url);
    if (!res.ok) continue;
    const data = await res.json();

    for (const item of data.rows || []) {
      const lbl = item?.row?.label;
      const src = item?.row?.image?.src;
      if (!LABEL_TO_ECOSORT[lbl] || !src) continue;

      const list = collected.get(lbl) || [];
      if (list.length < TARGET_PER_LABEL) {
        list.push({ src, rowIdx: item.row_idx });
        collected.set(lbl, list);
      }
    }
  }

  const manifest = [];
  let counter = 1;

  for (const lbl of neededLabels) {
    const meta = LABEL_TO_ECOSORT[lbl];
    const items = collected.get(lbl) || [];
    console.log(`Downloading ${items.length} images for ${meta.hfName} -> ${meta.category}...`);

    for (let i = 0; i < items.length; i++) {
      const imgRes = await fetch(items[i].src);
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());

      const filename = `${meta.prefix}-${String(i + 1).padStart(2, "0")}.jpg`;
      const relPath = `eval/images/${filename}`;
      fs.writeFileSync(path.resolve(relPath), buf);

      manifest.push({
        id: `EV-${String(counter).padStart(2, "0")}`,
        file: relPath,
        expectedCategory: meta.category,
        description: `${meta.hfName} #${i + 1} (row ${items[i].rowIdx}, ${DATASET})`,
      });
      counter++;
    }
  }

  fs.writeFileSync(
    path.resolve("eval/dataset.json"),
    JSON.stringify(manifest, null, 2),
    "utf8"
  );
  console.log(`\nSaved ${manifest.length} real images into eval/images/ and updated eval/dataset.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
