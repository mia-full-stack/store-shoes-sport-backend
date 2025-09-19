import dotenv from "dotenv"
dotenv.config()
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/sports-shoe-store"
let client
let db

export async function connectToDatabase() {
  if (db) {
    return db
  }

  try {
    client = new MongoClient(uri)
    await client.connect()
    db = client.db()
    console.log("✅ Connected to MongoDB")
    return db
  } catch (error) {
    console.error("❌ MongoDB connection error:", error)
    throw error
  }
}

export async function closeDatabaseConnection() {
  if (client) {
    await client.close()
    console.log("🔌 Disconnected from MongoDB")
  }
}

export { db }