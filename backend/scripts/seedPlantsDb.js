const fs = require("fs");
const path = require("path");
const { connectDB, getDB } = require("../config/db");

(async () => {
  await connectDB();
  const db = getDB();
  const seedPath = path.join(__dirname, "..", "data", "plantsSeed.json");
  const rows = JSON.parse(fs.readFileSync(seedPath, "utf8"));

  let count = 0;
  for (const row of rows) {
    const stock = Number(row.stock || 25);
    const doc = {
      ...row,
      price: Number(row.price || 0),
      stock,
      isAvailable: stock > 0,
      updatedAt: new Date(),
    };

    await db.collection("plants").updateOne(
      { name: doc.name },
      { $set: doc, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );

    count += 1;
  }

  console.log("Seeded plants:", count);
  process.exit(0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
