import { prisma } from "./prisma";

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/* ---------- Top-level categories (name must match your CategoryName enum) ---------- */
const categories = [
  { name: "ELECTRONICS", label: "Electronics", slug: "electronics" },
  { name: "FASHION_MEN", label: "Fashion: Men", slug: "fashion-men" },
  { name: "FASHION_WOMEN", label: "Fashion: Women", slug: "fashion-women" },
  { name: "KIDS_AND_BABY", label: "Kids and Baby", slug: "kids-and-baby" },
  {
    name: "HOME_AND_KITCHEN",
    label: "Home and Kitchen",
    slug: "home-and-kitchen",
  },
  { name: "FURNITURE", label: "Furniture", slug: "furniture" },
  { name: "GROCERIES", label: "Groceries and Food", slug: "groceries" },
  { name: "BEAUTY", label: "Beauty and Personal Care", slug: "beauty" },
  { name: "HEALTH", label: "Health and Wellness", slug: "health" },
  { name: "SPORTS", label: "Sports and Outdoors", slug: "sports" },
  { name: "AUTOMOTIVE", label: "Automotive", slug: "automotive" },
  {
    name: "BOOKS_AND_STATIONERY",
    label: "Books and Stationery",
    slug: "books-and-stationery",
  },
  {
    name: "TOOLS_AND_HARDWARE",
    label: "Tools and Hardware",
    slug: "tools-and-hardware",
  },
  { name: "PETS", label: "Pets", slug: "pets" },
  { name: "GIFTS", label: "Gifts and Occasions", slug: "gifts" },
  { name: "OTHER", label: "Other", slug: "other" },
];

/* ---------- Subcategories per category ---------- */
const subcategories = {
  ELECTRONICS: [
    "Mobile Phones",
    "Tablets",
    "Laptops",
    "Headphones",
    "Smart Watches",
    "Speakers",
    "Cameras",
    "Chargers and Cables",
    "Power Banks",
    "Gaming",
  ],
  FASHION_MEN: [
    "Shirts",
    "T-Shirts",
    "Shalwar Kameez",
    "Pants",
    "Jeans",
    "Jackets and Hoodies",
    "Hats and Caps",
    "Footwear",
    "Watches",
    "Wallets and Belts",
  ],
  FASHION_WOMEN: [
    "Stitched Suits",
    "Unstitched Suits",
    "Western Wear",
    "Tops",
    "Pants",
    "Abayas and Scarves",
    "Footwear",
    "Bags and Purses",
    "Jewelry",
    "Watches",
  ],
  KIDS_AND_BABY: [
    "Clothing",
    "Toys",
    "Diapers and Care",
    "Baby Feeding",
    "School Bags",
    "Stationery",
  ],
  HOME_AND_KITCHEN: [
    "Cookware",
    "Dinnerware",
    "Storage and Organizers",
    "Small Appliances",
    "Bedding",
    "Curtains and Decor",
    "Cleaning Supplies",
  ],
  FURNITURE: [
    "Beds and Mattresses",
    "Sofas",
    "Tables and Chairs",
    "Office Furniture",
    "Wardrobes and Storage",
  ],
  GROCERIES: [
    "Fruits and Vegetables",
    "Dairy and Eggs",
    "Meat and Poultry",
    "Rice, Flour and Pulses",
    "Oil and Spices",
    "Snacks",
    "Beverages",
    "Bakery",
  ],
  BEAUTY: [
    "Skincare",
    "Makeup",
    "Hair Care",
    "Fragrances",
    "Men's Grooming",
    "Hygiene",
  ],
  HEALTH: [
    "Vitamins and Supplements",
    "Medical Devices",
    "First Aid",
    "Fitness Equipment",
  ],
  SPORTS: [
    "Cricket",
    "Football",
    "Gym and Fitness",
    "Cycling",
    "Camping and Hiking",
    "Sportswear",
  ],
  AUTOMOTIVE: [
    "Car Accessories",
    "Bike Accessories",
    "Helmets",
    "Oils and Lubricants",
    "Tools and Repair",
  ],
  BOOKS_AND_STATIONERY: [
    "Textbooks",
    "Novels",
    "Notebooks",
    "Art Supplies",
    "Office Supplies",
  ],
  TOOLS_AND_HARDWARE: [
    "Hand Tools",
    "Power Tools",
    "Electrical",
    "Plumbing",
    "Paint and Supplies",
  ],
  PETS: ["Pet Food", "Toys", "Grooming", "Accessories"],
  GIFTS: ["Gift Sets", "Flowers", "Party Supplies", "Eid and Wedding"],
  OTHER: ["General"],
};

export async function seedCategories() {
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { name: c.name },
      update: { label: c.label, slug: c.slug, sortOrder: i },
      create: { ...c, sortOrder: i },
    });
  }
  console.log(`Seeded ${categories.length} categories`);
}

export async function seedSubcategories() {
  let count = 0;
  for (const [catName, subs] of Object.entries(subcategories)) {
    const category = await prisma.category.findUnique({
      where: { name: catName },
    });
    if (!category) {
      console.warn(`Category ${catName} not found, skipping its subcategories`);
      continue;
    }

    for (const [i, name] of subs.entries()) {
      const slug = slugify(name);
      await prisma.subcategory.upsert({
        where: { categoryId_slug: { categoryId: category.id, slug } },
        update: { name, sortOrder: i },
        create: { name, slug, sortOrder: i, categoryId: category.id },
      });
      count++;
    }
  }
  console.log(`Seeded ${count} subcategories`);
}

// Order matters: categories first, then subcategories
export async function seedAll() {
  await seedCategories();
  await seedSubcategories();
}
