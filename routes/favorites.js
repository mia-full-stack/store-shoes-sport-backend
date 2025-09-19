import express from "express"
import { connectDB } from "../config/database.js"
import { ObjectId } from "mongodb"

const router = express.Router()

// Get user's favorites
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params
    const db = await connectDB()

    // Get favorites with product details
    const favorites = await db
      .collection("favorites")
      .aggregate([
        { $match: { userId: new ObjectId(userId) } },
        {
          $lookup: {
            from: "products",
            localField: "productId",
            foreignField: "_id",
            as: "product",
          },
        },
        { $unwind: "$product" },
        { $sort: { createdAt: -1 } },
      ])
      .toArray()

    res.json(favorites)
  } catch (error) {
    console.error("Error fetching favorites:", error)
    res.status(500).json({ error: "Failed to fetch favorites" })
  }
})

// Add to favorites
router.post("/", async (req, res) => {
  try {
    const { userId, productId } = req.body

    if (!userId || !productId) {
      return res.status(400).json({ error: "userId and productId are required" })
    }

    const db = await connectDB()

    // Check if already in favorites
    const existingFavorite = await db.collection("favorites").findOne({
      userId: new ObjectId(userId),
      productId: new ObjectId(productId),
    })

    if (existingFavorite) {
      return res.status(400).json({ error: "Product already in favorites" })
    }

    // Add to favorites
    const result = await db.collection("favorites").insertOne({
      userId: new ObjectId(userId),
      productId: new ObjectId(productId),
      createdAt: new Date(),
    })

    res.status(201).json({
      message: "Added to favorites",
      favoriteId: result.insertedId,
    })
  } catch (error) {
    console.error("Error adding to favorites:", error)
    res.status(500).json({ error: "Failed to add to favorites" })
  }
})

// Remove from favorites
router.delete("/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params
    const db = await connectDB()

    const result = await db.collection("favorites").deleteOne({
      userId: new ObjectId(userId),
      productId: new ObjectId(productId),
    })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Favorite not found" })
    }

    res.json({ message: "Removed from favorites" })
  } catch (error) {
    console.error("Error removing from favorites:", error)
    res.status(500).json({ error: "Failed to remove from favorites" })
  }
})

// Check if product is in favorites
router.get("/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params
    const db = await connectDB()

    const favorite = await db.collection("favorites").findOne({
      userId: new ObjectId(userId),
      productId: new ObjectId(productId),
    })

    res.json({ isFavorite: !!favorite })
  } catch (error) {
    console.error("Error checking favorite status:", error)
    res.status(500).json({ error: "Failed to check favorite status" })
  }
})

export default router
