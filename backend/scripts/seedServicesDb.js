const { connectDB, getDB } = require("../config/db");

const DEFAULT_SERVICES = [
  {
    title: "Garden Maintenance",
    price: 5000,
    durationDays: 30,
    img: "img/service-1.jpg",
    steps: [
      "Inspect plants, soil, and garden area",
      "Remove weeds and dry leaves",
      "Water plants and apply organic fertilizers",
    ],
    isActive: true,
  },
  {
    title: "Lawn Care",
    price: 4000,
    durationDays: 15,
    img: "img/service-2.jpg",
    steps: [
      "Mow grass evenly",
      "Trim edges and remove weeds",
      "Apply fertilizers and pest control if required",
    ],
    isActive: true,
  },
  {
    title: "Plantation Services",
    price: 6000,
    durationDays: 20,
    img: "img/service-3.jpg",
    steps: [
      "Select suitable plants for the space",
      "Prepare soil with nutrients",
      "Plant and water properly",
    ],
    isActive: true,
  },
  {
    title: "Irrigation Management",
    price: 7000,
    durationDays: 30,
    img: "img/service-4.jpg",
    steps: [
      "Analyze water requirement",
      "Install drip or sprinkler system",
      "Schedule watering cycles",
    ],
    isActive: true,
  },
  {
    title: "Pruning & Trimming",
    price: 3500,
    durationDays: 10,
    img: "img/service-5.jpg",
    steps: [
      "Identify damaged branches",
      "Trim plants carefully",
      "Shape plants for better growth",
    ],
    isActive: true,
  },
  {
    title: "Seasonal Care",
    price: 4500,
    durationDays: 25,
    img: "img/service-6.jpg",
    steps: [
      "Identify seasonal plant needs",
      "Apply season-specific care",
      "Protect plants from climate stress",
    ],
    isActive: true,
  },
];

(async () => {
  await connectDB();
  const db = getDB();

  let count = 0;
  for (const service of DEFAULT_SERVICES) {
    await db.collection("services").updateOne(
      { title: service.title },
      {
        $set: {
          ...service,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    count += 1;
  }

  console.log("Seeded services:", count);
  process.exit(0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
