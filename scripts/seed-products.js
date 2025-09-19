import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = "sports_shoe_store"

const sampleProducts = [
  {
    name: "Nike Air Max 270",
    brand: "Nike",
    category: "Беговые кроссовки",
    price: 12990,
    originalPrice: 15990,
    description: "Легкие и комфортные кроссовки для ежедневных пробежек",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Черный", "Белый", "Синий"],
    images: ["/nike-air-max-270-black-running-shoes.jpg", "/nike-air-max-270-side.png", "/nike-air-max-270-sole-view.jpg"],
    inStock: true,
    featured: true,
    rating: 4.5,
    reviews: 128,
  },
  {
    name: "Adidas Ultraboost 22",
    brand: "Adidas",
    category: "Беговые кроссовки",
    price: 16990,
    originalPrice: 19990,
    description: "Профессиональные беговые кроссовки с технологией Boost",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Белый", "Черный", "Серый"],
    images: ["/adidas-ultraboost-22-white-running-shoes.jpg", "/adidas-ultraboost-22-side-profile.jpg", "/adidas-ultraboost-22-boost-sole.jpg"],
    inStock: true,
    featured: true,
    rating: 4.7,
    reviews: 95,
  },
  {
    name: "Puma RS-X3",
    brand: "Puma",
    category: "Lifestyle",
    price: 8990,
    originalPrice: 11990,
    description: "Стильные кроссовки в ретро стиле для повседневной носки",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: ["Белый", "Красный", "Синий"],
    images: ["/puma-rs-x3-white-lifestyle-sneakers.jpg", "/puma-rs-x3-retro-design.jpg", "/puma-rs-x3-colorful-accents.jpg"],
    inStock: true,
    featured: false,
    rating: 4.2,
    reviews: 67,
  },
  {
    name: "New Balance 990v5",
    brand: "New Balance",
    category: "Беговые кроссовки",
    price: 18990,
    originalPrice: 21990,
    description: "Премиальные кроссовки Made in USA с превосходной амортизацией",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Серый", "Черный"],
    images: ["/new-balance-990v5-grey-premium-sneakers.jpg", "/new-balance-990v5-made-in-usa.jpg", "/new-balance-990v5-cushioning-technology.jpg"],
    inStock: true,
    featured: true,
    rating: 4.8,
    reviews: 156,
  },
  {
    name: "Converse Chuck Taylor All Star",
    brand: "Converse",
    category: "Lifestyle",
    price: 5990,
    originalPrice: 6990,
    description: "Классические высокие кеды - икона стиля",
    sizes: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Черный", "Белый", "Красный", "Синий"],
    images: ["/converse-chuck-taylor-all-star-black-high-top.jpg", "/converse-chuck-taylor-classic-design.jpg", "/converse-chuck-taylor-rubber-sole.jpg"],
    inStock: true,
    featured: false,
    rating: 4.4,
    reviews: 203,
  },
  {
    name: "Reebok Classic Leather",
    brand: "Reebok",
    category: "Lifestyle",
    price: 7490,
    originalPrice: 8990,
    description: "Винтажные кроссовки из натуральной кожи",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Белый", "Черный", "Коричневый"],
    images: ["/reebok-classic-leather-white-vintage-sneakers.jpg", "/reebok-classic-leather-side-view.jpg", "/reebok-classic-leather-leather-texture.jpg"],
    inStock: true,
    featured: false,
    rating: 4.3,
    reviews: 89,
  },
]

async function seedProducts() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("[v0] Connected to MongoDB for seeding")

    const db = client.db(dbName)
    const productsCollection = db.collection("products")

    // Clear existing products
    await productsCollection.deleteMany({})
    console.log("[v0] Cleared existing products")

    // Insert sample products
    const result = await productsCollection.insertMany(sampleProducts)
    console.log(`[v0] Inserted ${result.insertedCount} products`)

    console.log("[v0] Database seeded successfully")
  } catch (error) {
    console.error("[v0] Seeding error:", error)
  } finally {
    await client.close()
  }
}

seedProducts()
