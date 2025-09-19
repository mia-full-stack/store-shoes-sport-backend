import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = "store-shoes-sport"

async function setupDatabase() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("[v0] Connected to MongoDB")

    const db = client.db(dbName)

    const collections = ["products", "categories", "users", "orders", "cart_items"]

    for (const collectionName of collections) {
      try {
        await db.createCollection(collectionName)
        console.log(`[v0] Created collection: ${collectionName}`)
      } catch (error) {
        if (error.code === 48) {
          console.log(`[v0] Collection ${collectionName} already exists`)
        } else {
          throw error
        }
      }
    }

    await db.collection("products").createIndex({ name: "text", brand: "text", category: "text" })
    await db.collection("products").createIndex({ category: 1 })
    await db.collection("products").createIndex({ brand: 1 })
    await db.collection("products").createIndex({ price: 1 })
    await db.collection("categories").createIndex({ name: 1 }, { unique: true })
    await db.collection("categories").createIndex({ slug: 1 }, { unique: true })
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("orders").createIndex({ userId: 1 })
    await db.collection("cart_items").createIndex({ userId: 1 })

    console.log("[v0] Database indexes created successfully")
  } catch (error) {
    console.error("[v0] Database setup error:", error)
  } finally {
    await client.close()
  }
}

setupDatabase()
