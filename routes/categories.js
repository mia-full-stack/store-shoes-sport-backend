import express from "express"
import { connectToDatabase } from "../config/database.js"

const router = express.Router()

// GET /api/categories - Get all categories
router.get("/", async (req, res) => {
  try {
    const db = await connectToDatabase()
    const productsCollection = db.collection("products")

    const [categories, brands] = await Promise.all([
      productsCollection.distinct("category"),
      productsCollection.distinct("brand"),
    ])

    res.json({ categories, brands })
  } catch (error) {
    console.error("Categories API error:", error)
    res.status(500).json({ error: "Failed to fetch categories" })
  }
})

// GET /api/categories/brands - Get all brands
router.get("/brands", async (req, res) => {
  try {
    const db = await connectToDatabase()
    const productsCollection = db.collection("products")

    // Get unique brands
    const brands = await productsCollection.distinct("brand")

    res.json({ brands })
  } catch (error) {
    console.error("Brands API error:", error)
    res.status(500).json({ error: "Failed to fetch brands" })
  }
})

export default router
