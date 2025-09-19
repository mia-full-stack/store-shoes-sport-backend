import express from "express"
import { connectToDatabase } from "../config/database.js"
import { ObjectId } from "mongodb"

const router = express.Router()

// GET /api/cart/:sessionId - Get cart items
router.get("/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params

    const db = await connectToDatabase()
    const cartCollection = db.collection("cart")

    const cartItems = await cartCollection.find({ sessionId }).toArray()

    res.json({ items: cartItems })
  } catch (error) {
    console.error("Cart GET error:", error)
    res.status(500).json({ error: "Failed to fetch cart" })
  }
})

// POST /api/cart - Add item to cart
router.post("/", async (req, res) => {
  try {
    const { sessionId, productId, quantity, size, color } = req.body

    console.log("[Backend] Adding to cart:", { sessionId, productId, quantity, size, color })

    if (!sessionId || !productId || !quantity) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const db = await connectToDatabase()
    const cartCollection = db.collection("cart")
    const productsCollection = db.collection("products")

    const product = await productsCollection.findOne({ _id: new ObjectId(productId) })
    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }

    // Check if item already exists in cart
    const existingItem = await cartCollection.findOne({
      sessionId,
      productId,
      size,
      color,
    })

    if (existingItem) {
      // Update quantity
      await cartCollection.updateOne({ _id: existingItem._id }, { $inc: { quantity: Number.parseInt(quantity) } })
    } else {
      // Add new item
      await cartCollection.insertOne({
        sessionId,
        productId,
        quantity: Number.parseInt(quantity),
        size,
        color,
        product,
        addedAt: new Date(),
      })
    }

    console.log("[Backend] Successfully added to cart")
    res.json({ success: true })
  } catch (error) {
    console.error("Cart POST error:", error)
    res.status(500).json({ error: "Failed to add to cart" })
  }
})

router.put("/:itemId", async (req, res) => {
  try {
    const { itemId } = req.params
    const { quantity } = req.body

    const db = await connectToDatabase()
    const cartCollection = db.collection("cart")

    await cartCollection.updateOne({ _id: new ObjectId(itemId) }, { $set: { quantity: Number.parseInt(quantity) } })

    res.json({ success: true })
  } catch (error) {
    console.error("Cart PUT error:", error)
    res.status(500).json({ error: "Failed to update cart item" })
  }
})

router.delete("/:itemId", async (req, res) => {
  try {
    const { itemId } = req.params

    const db = await connectToDatabase()
    const cartCollection = db.collection("cart")

    await cartCollection.deleteOne({ _id: new ObjectId(itemId) })

    res.json({ success: true })
  } catch (error) {
    console.error("Cart DELETE error:", error)
    res.status(500).json({ error: "Failed to remove cart item" })
  }
})

export default router
