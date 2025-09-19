import { MongoClient } from "mongodb"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = "sports_shoe_store"

async function seedData() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("[v0] Connected to MongoDB for seeding")

    const db = client.db(dbName)

    const categoriesPath = path.join(__dirname, "../data/categories.json")
    const categoriesData = JSON.parse(fs.readFileSync(categoriesPath, "utf8"))

    const categoriesCollection = db.collection("categories")
    await categoriesCollection.deleteMany({})
    const categoriesResult = await categoriesCollection.insertMany(categoriesData)
    console.log(`[v0] Inserted ${categoriesResult.insertedCount} categories`)

    const productsPath = path.join(__dirname, "../data/products.json")
    const productsData = JSON.parse(fs.readFileSync(productsPath, "utf8"))

    const productsCollection = db.collection("products")
    await productsCollection.deleteMany({})
    const productsResult = await productsCollection.insertMany(productsData)
    console.log(`[v0] Inserted ${productsResult.insertedCount} products`)

    console.log("[v0] Database seeded successfully with categories and products")

    console.log("\n[v0] Sample categories:")
    const sampleCategories = await categoriesCollection.find({}).limit(3).toArray()
    sampleCategories.forEach((cat) => console.log(`- ${cat.name} (${cat.slug})`))

    console.log("\n[v0] Sample products:")
    const sampleProducts = await productsCollection.find({}).limit(3).toArray()
    sampleProducts.forEach((prod) => console.log(`- ${prod.name} - ${prod.price}₽ (${prod.category})`))
  } catch (error) {
    console.error("[v0] Seeding error:", error)
  } finally {
    await client.close()
  }
}

seedData()
