function addDays(days: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export const shopCategories = [
  {
    name: "Dry Foods",
    itemCount: 58,
    description: "Rice, flour, noodles, biscuits, canned goods, and pantry stock.",
  },
  {
    name: "Beverages",
    itemCount: 26,
    description: "Soft drinks, milk drinks, tea packets, and bottled water.",
  },
  {
    name: "Educational",
    itemCount: 34,
    description: "Pens, pencils, exercise books, craft packs, and school supplies.",
  },
  {
    name: "Electronics",
    itemCount: 18,
    description: "Batteries, chargers, small accessories, and personal gadgets.",
  },
  {
    name: "Books",
    itemCount: 15,
    description: "Children's books, exam guides, story books, and religious books.",
  },
  {
    name: "Short Eats",
    itemCount: 22,
    description: "Packed snacks, sweets, chewing gum, and fast-moving treats.",
  },
] as const;

export const demoBatches = [
  {
    id: "batch-001",
    name: "Milk Powder 400g",
    brand: "Anchor",
    category: "Dry Foods",
    quantity: 24,
    manufacturedOn: addDays(-90),
    expiresOn: addDays(-2),
  },
  {
    id: "batch-002",
    name: "Chocolate Biscuits",
    brand: "Munchee",
    category: "Short Eats",
    quantity: 40,
    manufacturedOn: addDays(-45),
    expiresOn: addDays(3),
  },
  {
    id: "batch-003",
    name: "Yoghurt Drink",
    brand: "Highland",
    category: "Beverages",
    quantity: 18,
    manufacturedOn: addDays(-12),
    expiresOn: addDays(6),
  },
  {
    id: "batch-004",
    name: "Instant Noodles",
    brand: "Maggi",
    category: "Dry Foods",
    quantity: 56,
    manufacturedOn: addDays(-20),
    expiresOn: addDays(18),
  },
  {
    id: "batch-005",
    name: "Fruit Jam",
    brand: "Kist",
    category: "Dry Foods",
    quantity: 16,
    manufacturedOn: addDays(-60),
    expiresOn: addDays(28),
  },
  {
    id: "batch-006",
    name: "AA Batteries",
    brand: "Panasonic",
    category: "Electronics",
    quantity: 60,
    manufacturedOn: addDays(-150),
    expiresOn: addDays(240),
  },
  {
    id: "batch-007",
    name: "School Glue 100ml",
    brand: "Atlas",
    category: "Educational",
    quantity: 12,
    manufacturedOn: addDays(-30),
    expiresOn: addDays(44),
  },
] as const;
