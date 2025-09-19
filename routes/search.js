import express from "express"
import { connectToDatabase } from "../config/database.js"

const router = express.Router()

// GET /api/search - Search products
router.get("/", async (req, res) => {
  try {
    const { q, limit = 10 } = req.query

    if (!q) {
      return res.status(400).json({ error: "Search query is required" })
    }

    const db = await connectToDatabase()
    const productsCollection = db.collection("products")

    // Search in name, description, brand, and category
    const searchResults = await productsCollection
      .find({
        $or: [
          { name: { $regex: q, $options: "i" } },
          { description: { $regex: q, $options: "i" } },
          { brand: { $regex: q, $options: "i" } },
          { category: { $regex: q, $options: "i" } },
        ],
      })
      .limit(Number.parseInt(limit))
      .toArray()

    res.json({ results: searchResults })
  } catch (error) {
    console.error("Search API error:", error)
    res.status(500).json({ error: "Failed to search products" })
  }
})

export default router
