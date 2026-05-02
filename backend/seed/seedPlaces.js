const dotenv = require("dotenv");
const connectDB = require("../config/db");
const Place = require("../models/Place");

dotenv.config();

const places = [
  {
    name: "Petronas Twin Towers",
    state: "Kuala Lumpur",
    category: "City Landmark",
    description:
      "An iconic twin skyscraper landmark in Kuala Lumpur. Visitors can enjoy the surrounding KLCC area, photo spots, shopping, dining, and city views.",
    image:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
    locationName: "Kuala Lumpur City Centre, Kuala Lumpur",
    estimatedCost: 98,
    openingHours: "Usually 9:00 AM - 9:00 PM. Closed on selected days.",
    phone: "+60323318080",
    website: "https://www.petronastwintowers.com.my",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Evening for city lights and photos",
    tags: ["landmark", "city", "shopping", "photo spot"],
    coordinates: {
      lat: 3.1579,
      lng: 101.7116,
    },
    featured: true,
  },
  {
    name: "KLCC Park",
    state: "Kuala Lumpur",
    category: "Nature",
    description:
      "A landscaped urban park beside the Petronas Twin Towers with walking paths, greenery, lake views, and family-friendly open spaces.",
    image:
      "https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=1200&q=80",
    locationName: "KLCC, Kuala Lumpur",
    estimatedCost: 0,
    openingHours: "Usually open daily from morning until late evening.",
    phone: "Not available",
    website: "",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Morning or evening",
    tags: ["park", "family", "free", "city walk"],
    coordinates: {
      lat: 3.1557,
      lng: 101.7137,
    },
    featured: true,
  },
  {
    name: "Batu Caves",
    state: "Selangor",
    category: "Religious Site",
    description:
      "A famous limestone hill with Hindu temples, colourful stairways, cave attractions, and cultural landmarks near Kuala Lumpur.",
    image:
      "https://images.unsplash.com/photo-1589476993333-f55b84301219?auto=format&fit=crop&w=1200&q=80",
    locationName: "Gombak, Selangor",
    estimatedCost: 0,
    openingHours: "Usually open daily from early morning until evening.",
    phone: "+60361896284",
    website: "",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Morning before it gets hot",
    tags: ["culture", "temple", "cave", "photo spot"],
    coordinates: {
      lat: 3.2379,
      lng: 101.684,
    },
    featured: true,
  },
  {
    name: "Sunway Lagoon",
    state: "Selangor",
    category: "Theme Park",
    description:
      "A major family theme park in Bandar Sunway with water rides, amusement rides, wildlife attractions, and entertainment zones.",
    image:
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&w=1200&q=80",
    locationName: "Bandar Sunway, Selangor",
    estimatedCost: 200,
    openingHours: "Usually 10:00 AM - 6:00 PM. Check official schedule.",
    phone: "+60356390000",
    website: "https://sunwaylagoon.com",
    duration: "Half day - full day",
    bestTimeToVisit: "Weekday morning",
    tags: ["theme park", "family", "water park", "kids"],
    coordinates: {
      lat: 3.0716,
      lng: 101.6077,
    },
    featured: true,
  },
  {
    name: "Penang Hill",
    state: "Penang",
    category: "Nature",
    description:
      "A hill attraction offering cooler air, panoramic views of Penang, heritage buildings, walking trails, and access by funicular train.",
    image:
      "https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&w=1200&q=80",
    locationName: "Air Itam, Penang",
    estimatedCost: 30,
    openingHours: "Usually open daily. Funicular train hours may vary.",
    phone: "+6048288880",
    website: "https://www.penanghill.gov.my",
    duration: "2 - 4 hours",
    bestTimeToVisit: "Morning or late afternoon",
    tags: ["nature", "viewpoint", "family", "train"],
    coordinates: {
      lat: 5.4244,
      lng: 100.2697,
    },
    featured: true,
  },
  {
    name: "George Town Street Art",
    state: "Penang",
    category: "Culture",
    description:
      "A popular heritage-area walking experience featuring murals, creative street art, cafes, shops, and old-town architecture.",
    image:
      "https://images.unsplash.com/photo-1583395145517-1e3177037600?auto=format&fit=crop&w=1200&q=80",
    locationName: "George Town, Penang",
    estimatedCost: 0,
    openingHours: "Outdoor area. Best visited during daytime.",
    phone: "Not available",
    website: "",
    duration: "2 - 3 hours",
    bestTimeToVisit: "Morning or late afternoon",
    tags: ["street art", "heritage", "walking", "photo spot"],
    coordinates: {
      lat: 5.4141,
      lng: 100.3288,
    },
    featured: true,
  },
  {
    name: "Jonker Street Night Market",
    state: "Melaka",
    category: "Food Street",
    description:
      "A lively heritage street known for night market snacks, local food, souvenirs, antique shops, and weekend atmosphere.",
    image:
      "https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=1200&q=80",
    locationName: "Jonker Street, Melaka",
    estimatedCost: 30,
    openingHours: "Usually active on weekend evenings. Hours may vary.",
    phone: "Not available",
    website: "",
    duration: "1 - 3 hours",
    bestTimeToVisit: "Friday to Sunday evening",
    tags: ["food", "night market", "heritage", "shopping"],
    coordinates: {
      lat: 2.196,
      lng: 102.2465,
    },
    featured: true,
  },
  {
    name: "A Famosa",
    state: "Melaka",
    category: "Historical Site",
    description:
      "A historic Portuguese fortress remnant and one of Melaka's most recognised heritage landmarks near museums and old town attractions.",
    image:
      "https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=1200&q=80",
    locationName: "Bandar Hilir, Melaka",
    estimatedCost: 0,
    openingHours: "Outdoor site. Usually accessible during daytime.",
    phone: "Not available",
    website: "",
    duration: "30 minutes - 1 hour",
    bestTimeToVisit: "Morning or evening",
    tags: ["history", "heritage", "photo spot", "free"],
    coordinates: {
      lat: 2.1915,
      lng: 102.2501,
    },
    featured: false,
  },
  {
    name: "LEGOLAND Malaysia",
    state: "Johor",
    category: "Theme Park",
    description:
      "A family-friendly theme park resort with LEGO-themed rides, attractions, shows, water park areas, and activities for children.",
    image:
      "https://images.unsplash.com/photo-1627654023219-8950a9a8a1f0?auto=format&fit=crop&w=1200&q=80",
    locationName: "Iskandar Puteri, Johor",
    estimatedCost: 199,
    openingHours: "Usually open daily. Check official park calendar.",
    phone: "+6075978888",
    website: "https://www.legoland.com.my",
    duration: "Half day - full day",
    bestTimeToVisit: "Weekday morning",
    tags: ["theme park", "family", "kids", "rides"],
    coordinates: {
      lat: 1.4265,
      lng: 103.6292,
    },
    featured: true,
  },
  {
    name: "Desaru Coast",
    state: "Johor",
    category: "Beach",
    description:
      "A coastal tourism area known for beaches, resorts, water activities, family attractions, and relaxing seaside scenery.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    locationName: "Desaru, Johor",
    estimatedCost: 0,
    openingHours: "Outdoor beach area. Resort and attraction hours vary.",
    phone: "Not available",
    website: "",
    duration: "Half day - full day",
    bestTimeToVisit: "Morning or late afternoon",
    tags: ["beach", "resort", "family", "relax"],
    coordinates: {
      lat: 1.5407,
      lng: 104.263,
    },
    featured: false,
  },
  {
    name: "Langkawi Sky Bridge",
    state: "Kedah",
    category: "Nature",
    description:
      "A curved pedestrian bridge high above Langkawi's rainforest, offering mountain views and a memorable sightseeing experience.",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    locationName: "Machinchang, Langkawi, Kedah",
    estimatedCost: 85,
    openingHours: "Usually open daily depending on weather conditions.",
    phone: "+6049594225",
    website: "",
    duration: "2 - 3 hours",
    bestTimeToVisit: "Clear morning weather",
    tags: ["viewpoint", "nature", "cable car", "adventure"],
    coordinates: {
      lat: 6.3711,
      lng: 99.671,
    },
    featured: true,
  },
  {
    name: "Eagle Square",
    state: "Kedah",
    category: "City Landmark",
    description:
      "A popular Langkawi landmark featuring a large eagle sculpture facing the waterfront, suitable for photos and short sightseeing.",
    image:
      "https://images.unsplash.com/photo-1543731068-7e0f5beff43a?auto=format&fit=crop&w=1200&q=80",
    locationName: "Kuah, Langkawi, Kedah",
    estimatedCost: 0,
    openingHours: "Outdoor area. Usually accessible daily.",
    phone: "Not available",
    website: "",
    duration: "30 minutes - 1 hour",
    bestTimeToVisit: "Evening",
    tags: ["landmark", "photo spot", "free", "waterfront"],
    coordinates: {
      lat: 6.3067,
      lng: 99.8506,
    },
    featured: false,
  },
  {
    name: "Cameron Highlands Tea Plantation",
    state: "Pahang",
    category: "Nature",
    description:
      "A highland attraction famous for tea plantations, cool weather, green scenery, cafes, and relaxing countryside views.",
    image:
      "https://images.unsplash.com/photo-1564324732-dcf2c1c3635d?auto=format&fit=crop&w=1200&q=80",
    locationName: "Cameron Highlands, Pahang",
    estimatedCost: 0,
    openingHours: "Usually open during daytime. Individual estate hours vary.",
    phone: "Not available",
    website: "",
    duration: "1 - 3 hours",
    bestTimeToVisit: "Morning",
    tags: ["tea", "highland", "nature", "cool weather"],
    coordinates: {
      lat: 4.4914,
      lng: 101.388,
    },
    featured: true,
  },
  {
    name: "Genting Highlands",
    state: "Pahang",
    category: "Entertainment",
    description:
      "A hill resort destination with indoor and outdoor attractions, shopping, food, theme park activities, and cool mountain weather.",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
    locationName: "Genting Highlands, Pahang",
    estimatedCost: 100,
    openingHours: "Resort area open daily. Attraction hours vary.",
    phone: "+60361011118",
    website: "https://www.rwgenting.com",
    duration: "Half day - full day",
    bestTimeToVisit: "Weekday to avoid crowds",
    tags: ["theme park", "shopping", "food", "highland"],
    coordinates: {
      lat: 3.4239,
      lng: 101.7932,
    },
    featured: true,
  },
  {
    name: "Ipoh Old Town",
    state: "Perak",
    category: "Food Street",
    description:
      "A heritage area known for old-town architecture, white coffee, murals, kopitiams, local food, and relaxed walking routes.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    locationName: "Ipoh Old Town, Perak",
    estimatedCost: 30,
    openingHours: "Outdoor area. Shops and cafes usually open daytime.",
    phone: "Not available",
    website: "",
    duration: "2 - 4 hours",
    bestTimeToVisit: "Morning to afternoon",
    tags: ["food", "heritage", "coffee", "walking"],
    coordinates: {
      lat: 4.5975,
      lng: 101.075,
    },
    featured: false,
  },
  {
    name: "Kellie's Castle",
    state: "Perak",
    category: "Historical Site",
    description:
      "An unfinished colonial-era mansion with unique architecture, photo spots, and historical stories near Batu Gajah.",
    image:
      "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=1200&q=80",
    locationName: "Batu Gajah, Perak",
    estimatedCost: 10,
    openingHours: "Usually open daily during daytime.",
    phone: "+6053653381",
    website: "",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Morning or evening",
    tags: ["history", "castle", "photo spot", "heritage"],
    coordinates: {
      lat: 4.474,
      lng: 101.082,
    },
    featured: false,
  },
  {
    name: "Mount Kinabalu Park",
    state: "Sabah",
    category: "Nature",
    description:
      "A UNESCO-listed natural area known for mountain scenery, biodiversity, trails, cool climate, and access to Mount Kinabalu activities.",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
    locationName: "Ranau, Sabah",
    estimatedCost: 15,
    openingHours: "Usually open daily. Climbing activities require booking.",
    phone: "+6088212881",
    website: "",
    duration: "Half day - full day",
    bestTimeToVisit: "Morning with clear weather",
    tags: ["mountain", "nature", "UNESCO", "hiking"],
    coordinates: {
      lat: 6.075,
      lng: 116.558,
    },
    featured: true,
  },
  {
    name: "Tunku Abdul Rahman Marine Park",
    state: "Sabah",
    category: "Island",
    description:
      "A group of islands near Kota Kinabalu known for beaches, snorkelling, boat trips, clear water, and island-hopping activities.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    locationName: "Kota Kinabalu, Sabah",
    estimatedCost: 80,
    openingHours: "Boat and island activity hours vary by operator.",
    phone: "Not available",
    website: "",
    duration: "Half day - full day",
    bestTimeToVisit: "Morning",
    tags: ["island", "beach", "snorkelling", "boat"],
    coordinates: {
      lat: 5.973,
      lng: 116.014,
    },
    featured: true,
  },
  {
    name: "Sarawak Cultural Village",
    state: "Sarawak",
    category: "Culture",
    description:
      "A cultural attraction showcasing traditional houses, performances, crafts, and heritage from different ethnic groups in Sarawak.",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
    locationName: "Damai, Kuching, Sarawak",
    estimatedCost: 95,
    openingHours: "Usually open daily during daytime.",
    phone: "+6082841107",
    website: "https://scv.com.my",
    duration: "2 - 4 hours",
    bestTimeToVisit: "Morning or early afternoon",
    tags: ["culture", "heritage", "performance", "family"],
    coordinates: {
      lat: 1.7496,
      lng: 110.3177,
    },
    featured: true,
  },
  {
    name: "Bako National Park",
    state: "Sarawak",
    category: "Nature",
    description:
      "A national park near Kuching with rainforest trails, wildlife, coastal views, rock formations, and nature experiences.",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    locationName: "Kuching, Sarawak",
    estimatedCost: 20,
    openingHours: "Park access and boat times vary. Check before visiting.",
    phone: "+6082248088",
    website: "",
    duration: "Half day - full day",
    bestTimeToVisit: "Morning",
    tags: ["national park", "wildlife", "hiking", "nature"],
    coordinates: {
      lat: 1.7167,
      lng: 110.4667,
    },
    featured: true,
  },
  {
    name: "Jalan Alor Food Street",
    state: "Kuala Lumpur",
    category: "Food Street",
    description:
      "A famous evening food street in Bukit Bintang with hawker-style dishes, seafood, local snacks, and a lively tourist atmosphere.",
    image:
      "https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=1200&q=80",
    locationName: "Bukit Bintang, Kuala Lumpur",
    estimatedCost: 40,
    openingHours: "Usually active from evening until late night.",
    phone: "Not available",
    website: "",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Evening",
    tags: ["food", "night", "street food", "local cuisine"],
    coordinates: {
      lat: 3.1467,
      lng: 101.7087,
    },
    featured: false,
  },
  {
    name: "Thean Hou Temple",
    state: "Kuala Lumpur",
    category: "Religious Site",
    description:
      "A large Chinese temple known for traditional architecture, colourful decorations, city views, and cultural events.",
    image:
      "https://images.unsplash.com/photo-1518002054494-3a6f94352e9d?auto=format&fit=crop&w=1200&q=80",
    locationName: "Robson Heights, Kuala Lumpur",
    estimatedCost: 0,
    openingHours: "Usually open daily from morning until night.",
    phone: "+60322747088",
    website: "",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Morning or evening",
    tags: ["temple", "culture", "photo spot", "free"],
    coordinates: {
      lat: 3.1219,
      lng: 101.6873,
    },
    featured: false,
  },
  {
    name: "Aquaria KLCC",
    state: "Kuala Lumpur",
    category: "Family Activity",
    description:
      "An indoor oceanarium attraction near KLCC featuring marine life exhibits, underwater tunnel views, and family-friendly education.",
    image:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    locationName: "Kuala Lumpur Convention Centre, Kuala Lumpur",
    estimatedCost: 75,
    openingHours: "Usually open daily from late morning until evening.",
    phone: "+60323331888",
    website: "https://aquariaklcc.com",
    duration: "1 - 2 hours",
    bestTimeToVisit: "Afternoon or rainy day",
    tags: ["aquarium", "family", "indoor", "kids"],
    coordinates: {
      lat: 3.1537,
      lng: 101.7131,
    },
    featured: false,
  },
];

const seedPlaces = async () => {
  try {
    await connectDB();

    await Place.deleteMany({
      isCustom: { $ne: true },
    });

    await Place.insertMany(places);

    console.log(`Seed completed. Inserted ${places.length} places.`);
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
};

seedPlaces();