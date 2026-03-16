import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Plantation.css";

const Plantation = () => {

  const location = useLocation();
  const isUserPage = location.pathname.startsWith("/user");

  const [wishlist, setWishlist] = useState([]);
  const [quantity, setQuantity] = useState({});
  const [selectedPlant, setSelectedPlant] = useState(null);

  // 🔥 NEW STATES
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    setWishlist(stored);
  }, []);

  /* ================== FILTER CATEGORY BUTTONS ================== */
  const filterButtons = [
    "All",
    "Indoor Plants",
    "Outdoor Plants",
    "Flower Plants",
    "Decorative Plants",
    "Air Purifying Plants",
    "Astrology Plants (Zodiac Based)"
  ];

  const categories = [
    {
  title: "Indoor Plants",
  plants: [
    {
      name: "Snake Plant",
      img: "/img/plants/snake.jpg",
      price: 299,
      ph: "5.5 – 7.5",
      sunlight: "Low to bright indirect light",
      watering: "Every 10–15 days",
      soil: "Well-draining sandy soil",
      maintenance:
        "Extremely low maintenance. Avoid overwatering. Clean leaves occasionally.",
        Astrology: "Known for its 'protective' energy. It is often linked to Mars or Saturn due to its sharp, sword-like leaves that 'cut through' negative vibes. It is also said to bring good luck and prosperity when kept in the southeast corner of the house.",
      benefits: [
        "Air purifier",
        "Releases oxygen at night",
        "Improves indoor air quality",
      ],
    },
    {
      name: "Money Plant",
      img: "/img/plants/money-1.jpg",
      price: 249,
      ph: "6.0 – 7.5",
      sunlight: "Medium indirect light",
      watering: "Once a week",
      soil: "Moist, well-draining soil",
      maintenance:
        "Easy to grow in water or soil. Trim regularly to maintain shape.",
        Astrology: "Strongly associated with the planet Venus",

Placement: "The Southeast corner is considered the wealth corner. Keeping it here is said to attract financial prosperity.",
      benefits: [
        "Brings positive energy",
        "Improves indoor humidity",
        "Easy propagation",
        "increse wealth and prosperity",
      ],
      
    },
    {
      name: "Peace Lily",
      img: "/img/plants/peace.jpg",
      price: 399,
      ph: "5.5 – 6.5",
      sunlight: "Low to medium indirect light",
      watering: "Keep soil slightly moist",
      soil: "Rich organic soil",
      maintenance:
        "Water when leaves droop slightly. Avoid direct sunlight.",
        Astrology: "Associated with the Moon and Venus, representing peace, purity, and emotional balance.",
      benefits: [
        "Removes toxins from air",
        "Beautiful white flowers",
        "Improves air quality",
      ],
    },
    {
      name: "Areca Palm",
      img: "/img/plants/areca.jpg",
      price: 499,
      ph: "6.0 – 7.0",
      sunlight: "Bright indirect light",
      watering: "Twice a week",
      soil: "Loose, well-drained soil",
      maintenance:
        "Needs regular watering and occasional fertilizing.",
        Astrology: "Linked to the Sun and Mercury. It represents growth, vitality, and positive social energy.",
        Placement: "Best placed in the North, East, or Southeast to maximize the flow of 'positive energy'.",
      benefits: [
        "Natural humidifier",
        "Pet-friendly plant",
        "Enhances interior decor",
      ],
    },
    {
      name: "ZZ Plant",
      img: "/img/plants/zz.jpg",
      price: 349,
      ph: "6.0 – 7.0",
      sunlight: "Low to bright indirect light",
      watering: "Every 2–3 weeks",
      soil: "Dry, well-draining soil",
      maintenance:
        "Very drought-tolerant. Avoid excessive watering.",
        Placement: "Great for the office or study room to bring focus and steady career growth.",
      benefits: [
        "Low light tolerant",
        "Air purifying",
        "Low maintenance",
      ],
    },
    {
      name: "Rubber Plant",
      img: "/img/plants/rubber.jpg",
      price: 449,
      ph: "6.0 – 7.0",
      sunlight: "Bright indirect light",
      watering: "Once a week",
      soil: "Well-drained potting soil",
      maintenance:
        "Wipe leaves regularly and avoid cold drafts.",
        Astrology: "Its round, thick leaves are seen as 'money leaves'. Like the Money Plant, it is governed by Venus.",
        Placement: "Placing it in the Southeast of your living room is said to boost financial abundance.", 
      benefits: [
        "Improves indoor aesthetics",
        "Removes airborne toxins",
        "Large glossy leaves",
      ],
    },
    {
      name: "Aloe Vera",
      img: "/img/plants/aloe vera.jpg",
      price: 199,
      ph: "7.0 – 8.5",
      sunlight: "Bright direct sunlight",
      watering: "Every 2–3 weeks",
      soil: "Cactus mix soil",
      maintenance:
        "Needs minimal watering. Avoid water accumulation.",
        Astrology: "Strongly linked to Mars (the planet of healing and protection).",
      benefits: [
        "Medicinal properties",
        "Improves skin health",
        "Easy to maintain",
      ],
    },
    {
      name: "Spider Plant",
      img: "/img/plants/spider.jpg",
      price: 229,
      ph: "6.0 – 7.2",
      sunlight: "Bright indirect light",
      watering: "Once a week",
      soil: "Well-draining soil",
      maintenance:
        "Trim brown tips and avoid overwatering.",
        Astrology: "Linked to Mercury (communication and adaptability).",
      benefits: [
        "Removes indoor pollutants",
        "Easy propagation",
        "Pet-friendly plant",
      ],
    },
  ],
},

    /* ================= OUTDOOR ================= */
{
  title: "Outdoor Plants",
  plants: [
    {
      name: "Ficus",
      img: "/img/plants/ficus.jpg",
      price: 699,
      ph: "6.0 – 6.5",
      sunlight: "Full sun to partial shade",
      watering: "2–3 times per week",
      soil: "Well-drained fertile soil",
      maintenance:
        "Requires regular pruning to maintain shape. Protect from extreme frost.",

        Astrology: "Associated with Jupiter (Guru), the planet of expansion and wisdom. Its dense canopy represents the 'protective umbrella' of a teacher.",
        Placement: "Best in the North or East. It is believed to bring maturity and growth to the household.",
      benefits: [
        "Provides dense shade",
        "Improves air quality",
        "Excellent landscape tree",
      ],
    },
    {
      name: "Hibiscus",
      img: "/img/plants/hibiscus.jpg",
      price: 399,
      ph: "6.0 – 6.5",
      sunlight: "Full sunlight (6–8 hours daily)",
      watering: "Regular watering, keep soil moist",
      soil: "Rich, well-draining soil",
      maintenance:
        "Prune after flowering to encourage new blooms. Fertilize monthly.",
        Astrology: "Associated with Venus (the planet of love and beauty). It is believed to enhance relationships and bring harmony.",
        Placement: "Best placed in the South or West direction of your home.",
      benefits: [
        "Beautiful vibrant flowers",
        "Attracts butterflies",
        "Medicinal properties",
      ],
    },
    {
      name: "Palm Tree",
      img: "/img/plants/palm.jpg",
      price: 799,
      ph: "6.0 – 7.5",
      sunlight: "Full sun",
      watering: "Deep watering once a week",
      soil: "Sandy, well-drained soil",
      maintenance:
        "Remove dry fronds regularly. Needs good drainage to avoid root rot.",
        Astrology: "Represented by the Sun. Its height and structure symbolize 'high status' and authority.",
        Placement: "The South or West. Since these are heavy directions, tall trees like Palms help ground the energy and prevent 'financial leaks.'",
      benefits: [
        "Creates tropical look",
        "Heat tolerant",
        "Enhances landscape design",
      ],
    },
    {
      name: "Ashoka Plant",
      img: "/img/plants/ashoka.jpg",
      price: 899,
      ph: "6.5 – 7.5",
      sunlight: "Full sun",
      watering: "Moderate watering",
      soil: "Loamy, well-drained soil",
      maintenance:
        "Fast growing plant. Requires occasional trimming for hedge shape.",
        Astrology: "The name 'Ashoka' literally means 'without sorrow.' It is associated with the Moon and Mercury.",
        Placement: "Near the Main Gate or in the North.",
      benefits: [
        "Perfect privacy plant",
        "Fast growing",
        "Ideal for boundary walls",
      ],
    },
    {
      name: "Bamboo Plant",
      img: "/img/plants/bamboo-1.jpg",
      price: 349,
      ph: "6.0 – 7.0",
      sunlight: "Indirect to partial sunlight",
      watering: "Keep soil consistently moist",
      soil: "Moist, well-draining soil",
      maintenance:
        "Control spreading roots. Trim regularly for clean appearance.",
        Astrology: "Linked to Mercury (Budh), the planet of communication, business, and flexibility.",
        Placement: "The East for health or Southeast for wealth.",
      benefits: [
        "Fast growing plant",
        "Adds natural screening",
        "Eco-friendly and oxygen rich",
      ],
    },
    {
      name: "Bougainvillea",
      img: "/img/plants/bougainvillea.jpg",
      price: 499,
      ph: "5.5 – 6.5",
      sunlight: "Full sunlight",
      watering: "Low watering once established",
      soil: "Well-drained sandy soil",
      maintenance:
        "Minimal watering required. Prune to control growth and shape.",
        Astrology: "Associated with Mars. Because it has thorns, it is considered a 'protective' plant that guards the boundary.",
        Placement: "Boundary Walls or the Southwest corner.",
      benefits: [
        "Colorful flowering climber",
        "Drought tolerant",
        "Perfect for walls and fences",
      ],
    },
    {
      name: "Ixora",
      img: "/img/plants/ixora.jpg",
      price: 459,
      ph: "5.0 – 6.0",
      sunlight: "Full sun to partial shade",
      watering: "Regular watering",
      soil: "Acidic, well-drained soil",
      maintenance:
        "Needs acidic soil and regular fertilization for best blooms.",
        Astrology: "Connected to Mars and Venus. It is often used in worship and represents burning passion and creativity.",
        Placement: "Southeast (the fire corner).",
      benefits: [
        "Bright cluster flowers",
        "Ideal for garden borders",
        "Evergreen shrub",
      ],
    },
    {
      name: "Plumeria (Frangipani)",
      img: "/img/plants/plumeria.jpg",
      price: 599,
      ph: "6.0 – 7.0",
      sunlight: "Full sun",
      watering: "Moderate watering",
      soil: "Well-draining sandy soil",
      maintenance:
        "Needs proper sunlight. Reduce watering during winter season.",
        Astrology: "Strongly associated with Venus (Shukra) and Jupiter. It is often found near temples and is considered highly 'Sattvic' (pure).",
        Placement: "The North or East corner.",
      benefits: [
        "Fragrant flowers",
        "Decorative landscape tree",
        "Low maintenance once established",
      ],
    },
  ],
},
    /* ================= HERBS ================= */
{
  title: "Herbs Plants",
  plants: [
    {
      name: "Tulsi (Holy Basil)",
      img: "/img/plants/tulsi.jpg",
      price: 149,
      ph: "6.0 – 7.5",
      sunlight: "4–6 hours direct sunlight",
      watering: "Daily light watering",
      soil: "Well-drained organic soil",
      maintenance:
        "Remove flower buds to encourage leaf growth. Protect from frost.",
        Astrology: "Widely considered the most sacred pure plant. It is governed by Mercury (Budh) but is also deeply linked to Lord Vishnu. It is the only plant capable of clearing the 'Vastu Dosha' of an entire home.",
        Placement: "The Center, North, or East. Never place it in the South.",
      benefits: [
        "Boosts immunity",
        "Sacred and spiritual plant",
        "Natural air purifier",
      ],
    },
    {
      name: "Mint",
      img: "/img/plants/mint.jpg",
      price: 99,
      ph: "6.0 – 7.0",
      sunlight: "Partial sunlight",
      watering: "Keep soil consistently moist",
      soil: "Rich, moist soil",
      maintenance:
        "Prune regularly to prevent spreading. Best grown in containers.",
        Astrology: "Governed by Mercury, the planet of communication. Its refreshing scent is believed to clear the air of stale arguments and static energy.",
        Placement: "The North or Northwest.",
      benefits: [
        "Culinary herb",
        "Refreshing aroma",
        "Aids digestion",
      ],
    },
    {
      name: "Coriander",
      img: "/img/plants/coriander-1.png",
      price: 89,
      ph: "6.2 – 6.8",
      sunlight: "Full sun",
      watering: "Regular watering",
      soil: "Light, well-drained soil",
      maintenance:
        "Harvest leaves regularly. Avoid waterlogging.",
        Astrology: "Also linked to Mercury. Because it grows so quickly from seed to leaf, it represents the speed of thought and the quick arrival of money.",
        Placement: "The North (the direction of wealth).",
      benefits: [
        "Essential cooking herb",
        "Fast growing",
        "Rich in antioxidants",
      ],
    },
    {
      name: "Rosemary",
      img: "/img/plants/rosemary.jpg",
      price: 199,
      ph: "6.0 – 7.0",
      sunlight: "Full sunlight",
      watering: "Low watering",
      soil: "Sandy, well-drained soil",
      maintenance:
        "Avoid overwatering. Trim regularly to maintain shape.",
        Astrology: "Strongly associated with the Sun (Surya) and the Moon. The Sun gives it the power to boost memory, while the Moon connects it to the subconscious.",
        Placement: "The East (to catch the morning sun).",
      benefits: [
        "Aromatic herb",
        "Improves memory",
        "Natural mosquito repellent",
      ],
    },
    {
      name: "Basil",
      img: "/img/plants/basil.jpg",
      price: 129,
      ph: "6.0 – 7.5",
      sunlight: "6–8 hours sunlight",
      watering: "Keep soil moist",
      soil: "Rich organic soil",
      maintenance:
        "Pinch off flower buds to encourage leaf growth.",
        Astrology: "Linked to Jupiter (Guru) and Venus (Shukra). While Tulsi is for the soul, Sweet Basil is for the 'senses' and material happiness.",
        Placement: "The Northeast corner (the 'Ishan' corner).",
      benefits: [
        "Rich in antioxidants",
        "Perfect for Italian dishes",
        "Boosts immunity",
      ],
    },
    {
      name: "Curry Leaves",
      img: "/img/plants/curry.jpg",
      price: 159,
      ph: "6.0 – 7.5",
      sunlight: "Full sunlight",
      watering: "Moderate watering",
      soil: "Well-drained soil",
      maintenance:
        "Prune regularly for bushy growth. Protect from frost.",
        Astrology: "Associated with Mars (Mangal) due to its iron-rich nature and Saturn (Shani) due to its hardy, woody stem.",
        Placement: "The South or West.",
      benefits: [
        "Essential Indian cooking herb",
        "Medicinal properties",
        "Rich in iron and vitamins",
      ],
    },
    {
      name: "Thyme",
      img: "/img/plants/thyme.jpg",
      price: 179,
      ph: "6.0 – 8.0",
      sunlight: "Full sun",
      watering: "Low watering",
      soil: "Dry, sandy soil",
      maintenance:
        "Requires good drainage. Trim after flowering.",
        Astrology: "Connected to Venus and Jupiter. In ancient times, it was used to give 'courage' to warriors.",
        Placement: "The East or North.",
      benefits: [
        "Aromatic herb",
        "Antibacterial properties",
        "Used in soups and seasoning",
      ],
    },
    {
      name: "Oregano",
      img: "/img/plants/oregano.jpg",
      price: 169,
      ph: "6.0 – 8.0",
      sunlight: "Full sunlight",
      watering: "Moderate watering",
      soil: "Well-drained sandy soil",
      maintenance:
        "Cut back regularly to promote bushy growth.",
        Astrology: "Governed by Mercury. Its spicy, pungent nature is used to 'kickstart' stagnant social lives.",
        Placement: "The Northwest (the direction of guests and support).",
      benefits: [
        "Popular pizza herb",
        "Antioxidant rich",
        "Supports digestion",
      ],
    },
  ],
},

 /* ================= ASTROLOGY ================= */
{
  title: "Astrology Plants (Zodiac Based)",
  plants: [

    {
      name: "Aries – Red Geranium",
      img: "/img/plants/red geranium.jpg",
      price: 349,
      ph: "6.0 – 7.0",
      sunlight: "Full sunlight",
      watering: "Moderate watering",
      soil: "Well-drained fertile soil",
      maintenance: "Remove dead flowers regularly to promote blooming.",
      zodiac: "Aries ♈",
      planet: "Mars (Mangal)",
      type: "Outdoor Plant",
      benefits: [
        "Boosts courage & confidence",
        "Strengthens Mars energy",
        "Enhances leadership qualities"
      ]
    },

    {
      name: "Taurus – Jade Plant",
      img: "/img/plants/jade.jpg",
      price: 399,
      ph: "6.0 – 7.5",
      sunlight: "Bright indirect light",
      watering: "Water when soil dries",
      soil: "Cactus mix soil",
      maintenance: "Avoid overwatering and ensure good drainage.",
      zodiac: "Taurus ♉",
      planet: "Venus (Shukra)",
      type: "Indoor Plant",
      benefits: [
        "Attracts wealth & prosperity",
        "Enhances luxury energy",
        "Brings relationship harmony"
      ]
    },

    {
      name: "Gemini – Chamomile",
      img: "/img/plants/chamomile.jpg",
      price: 299,
      ph: "6.0 – 7.5",
      sunlight: "Full sun",
      watering: "Light regular watering",
      soil: "Light well-drained soil",
      maintenance: "Trim flowers regularly for new growth.",
      zodiac: "Gemini ♊",
      planet: "Mercury (Budh)",
      type: "Outdoor Plant",
      benefits: [
        "Improves communication",
        "Reduces stress",
        "Boosts mental clarity"
      ]
    },

    {
      name: "Cancer – White Lily",
      img: "/img/plants/white lily.jpg",
      price: 449,
      ph: "6.0 – 6.5",
      sunlight: "Partial sunlight",
      watering: "Keep soil moist",
      soil: "Rich organic soil",
      maintenance: "Remove faded flowers for better blooms.",
      zodiac: "Cancer ♋",
      planet: "Moon (Chandra)",
      type: "Indoor/Outdoor Plant",
      benefits: [
        "Emotional balance",
        "Brings peace and calmness",
        "Strengthens Moon energy"
      ]
    },

    {
      name: "Leo – Marigold",
      img: "/img/plants/marigold.jpg",
      price: 199,
      ph: "6.0 – 7.0",
      sunlight: "Full sunlight",
      watering: "Regular watering",
      soil: "Well-drained soil",
      maintenance: "Deadhead flowers for continuous bloom.",
      zodiac: "Leo ♌",
      planet: "Sun (Surya)",
      type: "Outdoor Plant",
      benefits: [
        "Boosts positivity",
        "Enhances confidence",
        "Strengthens Sun energy"
      ]
    },

    {
      name: "Virgo – Parsley",
      img: "/img/plants/parsley.jpg",
      price: 179,
      ph: "6.0 – 7.0",
      sunlight: "Partial to full sun",
      watering: "Keep soil moist",
      soil: "Rich fertile soil",
      maintenance: "Harvest regularly to encourage new leaves.",
      zodiac: "Virgo ♍",
      planet: "Mercury (Budh)",
      type: "Outdoor Plant (Can be grown Indoor)",
      benefits: [
        "Improves focus",
        "Enhances mental clarity",
        "Promotes health"
      ]
    },

    {
      name: "Libra – Orchid",
      img: "/img/plants/orchid.jpg",
      price: 599,
      ph: "5.5 – 6.5",
      sunlight: "Bright indirect light",
      watering: "Weekly watering",
      soil: "Orchid potting mix",
      maintenance: "Avoid direct sunlight and overwatering.",
      zodiac: "Libra ♎",
      planet: "Venus (Shukra)",
      type: "Indoor Plant",
      benefits: [
        "Promotes harmony",
        "Enhances beauty & love",
        "Strengthens Venus energy"
      ]
    },

    {
      name: "Scorpio – Dahlia",
      img: "/img/plants/dahlia.png",
      price: 349,
      ph: "6.5 – 7.0",
      sunlight: "Full sunlight",
      watering: "Regular watering",
      soil: "Well-drained fertile soil",
      maintenance: "Support stems and remove weak growth.",
      zodiac: "Scorpio ♏",
      planet: "Mars (Mangal)",
      type: "Outdoor Plant",
      benefits: [
        "Enhances inner strength",
        "Protects from negative energy",
        "Improves transformation power"
      ]
    },
    {
      name: "Sagittarius – Cedar Plant",
      img: "/img/plants/cedar plant.jpg",
      price: 699,
      ph: "6.0 – 7.5",
      sunlight: "Full sunlight",
      watering: "Moderate watering",
      soil: "Well-drained soil",
      maintenance: "Requires open space for growth.",
      zodiac: "Sagittarius ♐",
      planet: "Jupiter (Guru)",
      type: "Outdoor Plant",
      benefits: [
        "Promotes wisdom",
        "Encourages spiritual growth",
        "Strengthens Jupiter energy"
      ]
    },

    {
      name: "Capricorn – Cypress Plant",
      img: "/img/plants/cypress.jpg",
      price: 549,
      ph: "6.0 – 7.5",
      sunlight: "Full sun",
      watering: "Moderate watering",
      soil: "Sandy well-drained soil",
      maintenance: "Trim regularly for shape.",
      zodiac: "Capricorn ♑",
      planet: "Saturn (Shani)",
      type: "Outdoor Plant",
      benefits: [
        "Brings stability",
        "Improves discipline",
        "Reduces Saturn negativity"
      ]
    },

    {
      name: "Aquarius – Blue Hydrangea",
      img: "/img/plants/Blue Hydrangea.jpg",
      price: 499,
      ph: "5.5 – 6.5",
      sunlight: "Partial sunlight",
      watering: "Regular watering",
      soil: "Moist acidic soil",
      maintenance: "Prune after flowering season.",
      zodiac: "Aquarius ♒",
      planet: "Saturn (Shani)",
      type: "Outdoor Plant",
      benefits: [
        "Enhances creativity",
        "Brings emotional clarity",
        "Encourages innovation"
      ]
    },
    {
      name: "Pisces – Water Lily",
      img: "/img/plants/water lily.jpg",
      price: 449,
      ph: "6.5 – 7.5",
      sunlight: "Full sunlight",
      watering: "Keep in water container",
      soil: "Aquatic soil",
      maintenance: "Requires clean water environment.",
      zodiac: "Pisces ♓",
      planet: "Jupiter (Guru)",
      type: "Outdoor Plant (Water Garden)",
      benefits: [
        "Enhances intuition",
        "Promotes peace",
        "Strengthens spiritual energy"
      ]
    }
  ],
},
/* ================= FLOWER PLANTS ================= */
{
  title: "Flower Plants",
  plants: [

    {
      name: "Petunia",
      img: "/img/plants/petunia.jpg",
      price: 199,
      ph: "6.0 – 7.0",
      sunlight: "Full sunlight",
      watering: "Water regularly but avoid overwatering",
      soil: "Well-drained fertile soil",
      maintenance: "Remove faded flowers to encourage blooming.",
      Astrology: "Associated with Venus (Shukra) due to its vibrant, soft blooms. It represents social harmony and grace.",
  
      Type: "Outdoor Plant",
        benefits: [
        "Bright colorful blooms",
        "Perfect for balconies & gardens",
        "Long flowering season"
      ]
    },

    {
      name: "Zinnia",
      img: "/img/plants/zinnia.jpg",
      price: 149,
      ph: "5.5 – 7.5",
      sunlight: "Full sun",
      watering: "Moderate watering",
      soil: "Light well-drained soil",
      maintenance: "Deadhead regularly for continuous flowers.",
      Astrology: "Linked to the Sun (Surya) because it loves the heat and stands tall. It symbolizes endurance and daily strength.",
    
      Type: "Outdoor Plant",

Placement: "East. This placement allows it to soak up morning solar energy, which it then radiates back to the home to boost the residents' confidence.",
      benefits: [
        "Attracts butterflies",
        "Heat tolerant",
        "Easy to grow"
      ]
    },

    {
      name: "Dianthus",
      img: "/img/plants/dianthus.jpg",
      price: 179,
      ph: "6.0 – 7.5",
      sunlight: "Full to partial sun",
      watering: "Moderate watering",
      soil: "Rich well-drained soil",
      maintenance: "Trim after flowering for better growth.",
      Astrology: "Associated with Jupiter (Guru) and Venus. Known as the \"Flower of the Gods,\" its fragrance is considered \"Sattvic\" (pure).",
      Type: "Outdoor Plant",

Placement: "Northeast. This is the most sacred corner; a fragrant Dianthus here helps maintain a calm and spiritual atmosphere.",
      benefits: [
        "Fragrant flowers",
        "Perfect for borders",
        "Low maintenance"
      ]
    },

    {
      name: "Begonia",
      img: "/img/plants/begonia.jpg",
      price: 249,
      ph: "5.5 – 6.5",
      sunlight: "Partial shade",
      watering: "Keep soil slightly moist",
      soil: "Rich organic soil",
      maintenance: "Avoid direct sunlight.",
      Astrology: "Linked to the Moon (Chandra) and Venus. It represents hidden beauty and internal emotional balance.",
      Planet: "Moon (Chandra)",
      Type: "Indoor / Outdoor (Shade)",

Placement: "North or Northwest. Since it dislikes harsh sun, the Northwest (direction of the Moon) is perfect for emotional stability.",
      benefits: [
        "Beautiful foliage & flowers",
        "Ideal for shaded areas",
        "Indoor & outdoor friendly"
      ]
    },
  ]
},
/* ================= DECORATIVE PLANTS ================= */
{
  title: "Decorative Plants",
  plants: [

    {
      name: "Croton",
      img: "/img/plants/croton.jpg",
      price: 399,
      ph: "6.0 – 6.5",
      sunlight: "Bright indirect light",
      watering: "Keep soil slightly moist",
      soil: "Well-drained potting mix",
      maintenance: "Wipe leaves to maintain shine.",
      Astrology: "Its multi-colored leaves represent the \"Navagrahas\" (Nine Planets). It is a high-energy plant that stimulates creativity.",
      Planet: "Mercury (Budh) & Sun (Surya)",
      Type: "Indoor (Bright Light) / Outdoor",

Placement: "East or Southeast. It is excellent for people in creative fields like marketing or design to keep near their workspace.",
      benefits: [
        "Colorful foliage",
        "Enhances interior decor",
        "Air purifying"
      ]
    },

    {
      name: "Aglaonema",
      img: "/img/plants/aglaonema.png",
      price: 449,
      ph: "6.0 – 6.5",
      sunlight: "Low to bright indirect light",
      watering: "Moderate watering",
      soil: "Rich well-drained soil",
      maintenance: "Avoid overwatering.",
      Astrology: "Known as a \"Good Fortune\" plant. Associated with Jupiter, it represents steady, quiet growth without much demand.",

Type: "Indoor Plant",

Placement: "North or Northeast. It is perfect for \"Entry Halls\" to welcome prosperity as soon as you walk in.",
      benefits: [
        "Low light tolerant",
        "Beautiful patterned leaves",
        "Improves indoor air"
      ]
    },

    {
      name: "Calathea",
      img: "/img/plants/calathea.jpg",
      price: 499,
      ph: "6.0 – 6.5",
      sunlight: "Indirect light",
      watering: "Keep soil moist",
      soil: "Peat-based soil mix",
      maintenance: "Prefers humid environment.",
      Astrology: "Associated with Mercury. The way its leaves fold up at night (like hands in prayer) represents discipline and gratitude.",
      Planet: "Mercury (Budh)",
      Type: "Indoor Plant",

Placement: "North or West. Keeping it in the West helps with \"Sunset energy,\" bringing a sense of ritual and peace to the evening.",
      benefits: [
        "Decorative leaf patterns",
        "Pet friendly",
        "Ideal for indoor spaces"
      ]
    },

    {
      name: "Dracaena Marginata",
      img: "/img/plants/Dracaena Marginata.jpg",
      price: 549,
      ph: "6.0 – 7.0",
      sunlight: "Bright indirect light",
      watering: "Water when soil dries",
      soil: "Well-drained soil",
      maintenance: "Trim dry leaves occasionally.",
      Astrology: "Its sharp, sword-like leaves link it to Mars (Mangal). It is a protective plant that filters out negative intentions from visitors.",
      Planet: "Mars (Mangal)",
      Type: "Indoor Plant",

Placement: "South or Southeast. This helps ground the \"Fire\" energy of these directions, turning it into productive ambition.",
      benefits: [
        "Modern aesthetic look",
        "Air purifier",
        "Low maintenance"
      ]
    },

    
  ]
},
// ================= AIR PURIFYING PLANTS =================
{
  title: "Air Purifying Plants",
  plants: [
    {
      name: "Boston Fern",
      img: "/img/plants/boston fern.jpg",
      price: 499,
      ph: "6.0 – 6.5",
      sunlight: "Indirect bright light",
      watering: "Keep soil consistently moist",
      soil: "Rich, well-drained soil",
      maintenance: "Needs humidity and regular misting.",
      Astrology: "Linked to the Moon and Mercury. Because it loves humidity and water, it helps balance the \"water element\" in a home.",
      Planet: "Moon (Chandra)",
      Type: "Indoor Plant",

Placement: "North or Northwest. It is perfect for bathrooms or damp corners to keep the energy from turning \"moldy\" or stagnant.",
      benefits: [
        "Removes formaldehyde and toxins",
        "Improves indoor air humidity",
        "Safe for pets"
      ]
    },
    {
      name: "Areca Palm",
      img: "/img/plants/areca palm.jpg",
      price: 799,
      ph: "6.0 – 7.0",
      sunlight: "Bright indirect sunlight",
      watering: "Water when top soil dries",
      soil: "Well-drained sandy soil",
      maintenance: "Low maintenance indoor palm.",
      Astrology: "Associated with Mercury and the Sun. It is one of the best \"Vastu-boosters\" for social status.",
      Planet: "Mercury (Budh)",
      Type: "Indoor / Outdoor",

Placement: "North, East, or Southeast. It helps clear the path for communication and social invitations.",
      benefits: [
        "Acts as natural air humidifier",
        "Removes harmful pollutants",
        "Adds tropical look to interiors"
      ]
    },
    {
      name: "Rubber Plant",
      img: "/img/plants/rubber plant.jpg",
      price: 699,
      ph: "6.0 – 6.5",
      sunlight: "Medium to bright indirect light",
      watering: "Water moderately",
      soil: "Well-draining potting mix",
      maintenance: "Wipe leaves to remove dust.",
      Astrology: "Associated with Venus and Jupiter. Its round leaves represent wealth \"coins\" that are thick and sturdy.",
      Planet: "Venus (Shukra)",
      Type: "Indoor Plant",

Placement: "Southeast (Wealth Corner). It is believed to bring \"Fat\" profits and stability to business owners.",
      benefits: [
        "Absorbs airborne toxins",
        "Improves oxygen levels",
        "Low maintenance indoor plant"
      ]
    },
    {
      name: "Lady Palm",
      img: "/img/plants/lady plam.jpg",
      price: 849,
      ph: "6.0 – 7.0",
      sunlight: "Indirect bright light",
      watering: "Moderate watering",
      soil: "Well-drained organic soil",
      maintenance: "Remove dry leaves regularly.",
      Astrology: "Linked to Saturn (Shani) and Jupiter. It is a slow-growing, resilient plant that teaches patience and long-term success.",
     
      Type: "Indoor Plant",

Placement: "West. Saturn rules the West; this plant here helps filter out \"hardship\" and replaces it with steady resilience.",
      benefits: [
        "Removes ammonia from air",
        "Enhances indoor aesthetics",
        "Long lifespan plant"
      ]
    }
  ]
}


];
/* ================== FILTER LOGIC ================== */
  const filteredCategories = categories
    .filter((category) =>
      activeCategory === "All" ? true : category.title === activeCategory
    )
    .map((category) => ({
      ...category,
      plants: category.plants.filter((plant) =>
        plant.name.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    }))
    .filter((category) => category.plants.length > 0);

    /* ================== QUANTITY ================== */
  
  const increaseQty = (name) => {
    setQuantity((prev) => ({
      ...prev,
      [name]: (prev[name] || 1) + 1,
    }));
  };

 const decreaseQty = (name) => {
    setQuantity((prev) => ({
      ...prev,
      [name]: prev[name] > 1 ? prev[name] - 1 : 1,
    }));
  };

  /* ================== WISHLIST ================== */
const toggleWishlist = (plant) => {
    const existing = wishlist.find((item) => item.name === plant.name);
    let updated = existing
      ? wishlist.filter((item) => item.name !== plant.name)
      : [...wishlist, plant];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };

   /* ================== CART ================== */
  const addToCart = (plant) => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find((item) => item.name === plant.name);

    if (existing) {
      existing.qty += quantity[plant.name] || 1;
    } else {
      cart.push({ ...plant, qty: quantity[plant.name] || 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Added to Cart!");
  };

    return (
  <>
    {!isUserPage && <Topbar />}
    {!isUserPage && <Navbar />}

    <div className="plantation-container">
        <h2 className="plantation-title">Buy Plants Online</h2>

        {/* 🔥 SEARCH BAR */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search plant by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* 🔥 CATEGORY FILTER BUTTONS */}
        <div className="filter-container">
          {filterButtons.map((btn, index) => (
            <button
              key={index}
              className={`filter-btn ${
                activeCategory === btn ? "active" : ""
              }`}
              onClick={() => setActiveCategory(btn)}
            >
              {btn}
            </button>
          ))}
        </div>

       {/* 🔥 FILTERED DISPLAY */}
        {filteredCategories.map((category, index) => (
          <div key={index} className="category-section">
            <h3 className="category-title">{category.title}</h3>

            <div className="plant-grid">
              {category.plants.map((plant, i) => {
                const isWishlisted = wishlist.some(
                  (item) => item.name === plant.name
                );

                return (
                  <div className="plant-card" key={i}>
                    <img src={plant.img} alt={plant.name} />

                    <div
                      className="wishlist"
                      onClick={() => toggleWishlist(plant)}
                    >
                      {isWishlisted ? "❤️" : "🤍"}
                    </div>

                    <h4>{plant.name}</h4>
                    <p>₹{plant.price}</p>

                    <div className="qty-container">
                      <button onClick={() => decreaseQty(plant.name)}>
                        -
                      </button>
                      <span>{quantity[plant.name] || 1}</span>
                      <button onClick={() => increaseQty(plant.name)}>
                        +
                      </button>
                    </div>

                    <button
                      className="buy-btn"
                      onClick={() => addToCart(plant)}
                    >
                      Add to Cart
                    </button>

                    <button
                      className="view-btn"
                      onClick={() => setSelectedPlant(plant)}
                    >
                      View Plant & Guidelines
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ===== MODAL ===== */}
      {selectedPlant && (
        <div className="plant-modal-overlay">
          <div className="plant-modal">
            <div className="plant-modal-left">
              <img
                src={selectedPlant.img}
                alt={selectedPlant.name}
              />
            </div>

            <div className="plant-modal-right">
              <h2 className="modal-title">
                {selectedPlant.name}
              </h2>

              <div className="modal-section">
                <h3>🌿 Benefits</h3>
                <ul>
                  {selectedPlant.benefits.map(
                    (item, index) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>
              </div>

              <div className="modal-section">
                <h3>📋 Plant Guidelines</h3>
                <p>
                  <strong>Type:</strong>{" "}
                  {selectedPlant.type}
                </p>
                <p>
                  <strong>pH Level:</strong>{" "}
                  {selectedPlant.ph}
                </p>
                <p>
                  <strong>Sunlight:</strong>{" "}
                  {selectedPlant.sunlight}
                </p>
                <p>
                  <strong>Watering:</strong>{" "}
                  {selectedPlant.watering}
                </p>
                <p>
                  <strong>Soil Type:</strong>{" "}
                  {selectedPlant.soil}
                </p>
              </div>

              <div className="modal-section">
                <h3>🌱 Maintenance & Care</h3>
                <p>{selectedPlant.maintenance}</p>
              </div>

              {/* <button
                className="modal-close-btn"
                onClick={() => setSelectedPlant(null)}
              >
                Close
              </button> */}


              {/* Astrology Section */}
  {selectedPlant.Astrology && (
    <div className="modal-section">
      <h3>🔮 Astrology</h3>
      <p>{selectedPlant.Astrology}</p>
    </div>
  )}

  {/* Placement Section */}
  {selectedPlant.Placement && (
    <div className="modal-section">
      <h3>📍 Ideal Placement</h3>
      <p>{selectedPlant.Placement}</p>
    </div>
  )}

              <button
                className="modal-close-btn"
                onClick={() => setSelectedPlant(null)}
              >
                Close
              </button>
              
            </div>
          </div>
          
        </div>
      )}

            {!isUserPage && <Footer />}
    </>

  );
};

export default Plantation;