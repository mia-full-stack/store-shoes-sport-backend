import express from "express"
import { ObjectId } from "mongodb"
import { connectToDatabase } from "../config/database.js"

const router = express.Router()

// GET /api/products - Get all products with filtering and pagination
router.get("/", async (req, res) => {
  try {
    const { category, brand, search, featured, page = 1, limit = 12 } = req.query

    const db = await connectToDatabase()
    const productsCollection = db.collection("products")

    // Build filter object
    const filter = {}

    if (category) {
      filter.category = category
    }

    if (brand) {
      filter.brand = brand
    }

    if (search) {
      filter.$text = { $search: search }
    }

    if (featured === "true") {
      filter.featured = true
    }

    // Calculate skip for pagination
    const skip = (Number.parseInt(page) - 1) * Number.parseInt(limit)

    // Get products with pagination
    const products = await productsCollection.find(filter).skip(skip).limit(Number.parseInt(limit)).toArray()

    // Get total count for pagination
    const total = await productsCollection.countDocuments(filter)

    res.json({
      products,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / Number.parseInt(limit)),
      },
    })
  } catch (error) {
    console.error("Products API error:", error)
    res.status(500).json({ error: "Failed to fetch products" })
  }
})

// GET /api/products/:id - Get single product
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID format" })
    }

    const db = await connectToDatabase()
    const productsCollection = db.collection("products")

    const product = await productsCollection.findOne({ _id: new ObjectId(id) })

    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }

    res.json(product)
  } catch (error) {
    console.error("Product API error:", error)
    res.status(500).json({ error: "Failed to fetch product" })
  }
})

export default router
