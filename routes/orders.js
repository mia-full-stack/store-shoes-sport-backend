import express from "express"
import jwt from "jsonwebtoken"
import { connectToDatabase } from "../config/database.js"
import emailService from "../services/email-service.js"
import { ObjectId } from "mongodb"

const router = express.Router()

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "")

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = decoded
    } catch (error) {
      // Token invalid, but continue without user
      req.user = null
    }
  }

  next()
}

// GET /api/orders/:sessionId - Get user orders
router.get("/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")

    const orders = await ordersCollection.find({ sessionId }).sort({ createdAt: -1 }).toArray()

    res.json({ orders })
  } catch (error) {
    console.error("Orders GET error:", error)
    res.status(500).json({ error: "Failed to fetch orders" })
  }
})

router.get("/user/me", verifyToken, async (req, res) => {
  try {
    console.log("[v0] GET /user/me - User:", req.user)

    if (!req.user) {
      console.log("[v0] No user in request")
      return res.status(401).json({ error: "Authentication required" })
    }

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")
    const usersCollection = db.collection("users")

    let user
    try {
      // Check if userId is a valid ObjectId format
      if (!ObjectId.isValid(req.user.userId)) {
        console.log("[v0] Invalid userId format:", req.user.userId)
        return res.status(400).json({ error: "Invalid user ID format" })
      }

      console.log("[v0] Looking for user with ID:", req.user.userId)
      user = await usersCollection.findOne({ _id: new ObjectId(req.user.userId) })
      console.log("[v0] Found user:", user ? "Yes" : "No")
    } catch (dbError) {
      console.error("[v0] Database error when finding user:", dbError)
      return res.status(500).json({ error: "Database error when finding user" })
    }

    if (!user) {
      console.log("[v0] User not found in database")
      return res.status(404).json({ error: "User not found" })
    }

    console.log("[v0] Searching orders for email:", user.email)

    try {
      const orders = await ordersCollection.find({ userEmail: user.email }).sort({ createdAt: -1 }).toArray()
      console.log("[v0] Found orders:", orders.length)
      res.json({ orders })
    } catch (ordersError) {
      console.error("[v0] Database error when finding orders:", ordersError)
      return res.status(500).json({ error: "Database error when finding orders" })
    }
  } catch (error) {
    console.error("[v0] User orders GET error:", error)
    res.status(500).json({ error: "Failed to fetch user orders" })
  }
})

// POST /api/orders - Create new order
router.post("/", async (req, res) => {
  try {
    const { sessionId, items, shippingAddress, paymentMethod, total, userEmail, userFullName, orderDetails } = req.body

    if (!sessionId || !items || !shippingAddress || !paymentMethod || !total) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")
    const cartCollection = db.collection("cart")
    const usersCollection = db.collection("users")

    const orderNumber = `SP-${Date.now().toString(36).toUpperCase()}`

    let user = null
    if (userEmail) {
      user = await usersCollection.findOne({ email: userEmail })

      if (!user) {
        const newUser = {
          email: userEmail,
          name: userFullName || `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          shippingAddress: {
            street: shippingAddress.address,
            city: shippingAddress.city,
            postalCode: shippingAddress.postalCode,
            country: shippingAddress.country || "Россия",
          },
          phone: shippingAddress.phone,
          createdAt: new Date(),
          updatedAt: new Date(),
          isGuestUser: true,
        }

        const userResult = await usersCollection.insertOne(newUser)
        user = { ...newUser, _id: userResult.insertedId }
        console.log(`Created new guest user: ${userEmail}`)
      }
    }

    const order = {
      sessionId,
      orderNumber,
      items,
      shippingAddress: {
        ...shippingAddress,
        fullName: userFullName || `${shippingAddress.firstName} ${shippingAddress.lastName}`,
      },
      paymentMethod,
      total,
      subtotal: orderDetails?.subtotal || total,
      shipping: orderDetails?.shipping || 0,
      deliveryMethod: orderDetails?.deliveryMethod || "dhl",
      status: "В обработке",
      userEmail,
      userFullName,
      userId: user?._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await ordersCollection.insertOne(order)

    if (userEmail) {
      try {
        await emailService.sendOrderConfirmation(order, userEmail)
        console.log(`Order confirmation email sent to ${userEmail}`)
      } catch (emailError) {
        console.error("Failed to send order confirmation email:", emailError)
      }
    }

    await cartCollection.deleteMany({ sessionId })

    res.json({
      success: true,
      orderId: result.insertedId,
      orderNumber,
      user: user
        ? {
            id: user._id,
            email: user.email,
            name: user.name,
          }
        : null,
    })
  } catch (error) {
    console.error("Orders POST error:", error)
    res.status(500).json({ error: "Failed to create order" })
  }
})

// GET /api/orders/user/:email - Get orders by user email
router.get("/user/:email", async (req, res) => {
  try {
    const { email } = req.params

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")

    const orders = await ordersCollection.find({ userEmail: email }).sort({ createdAt: -1 }).toArray()

    res.json({ orders })
  } catch (error) {
    console.error("User orders GET error:", error)
    res.status(500).json({ error: "Failed to fetch user orders" })
  }
})

// GET /api/orders/order/:orderId - Get specific order
router.get("/order/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")

    const order = await ordersCollection.findOne({ _id: orderId })

    if (!order) {
      return res.status(404).json({ error: "Order not found" })
    }

    res.json(order)
  } catch (error) {
    console.error("Order GET error:", error)
    res.status(500).json({ error: "Failed to fetch order" })
  }
})

// PUT /api/orders/:orderId/status - Update order status
router.put("/:orderId/status", async (req, res) => {
  try {
    const { orderId } = req.params
    const { status } = req.body

    if (!status) {
      return res.status(400).json({ error: "Status is required" })
    }

    const db = await connectToDatabase()
    const ordersCollection = db.collection("orders")

    const order = await ordersCollection.findOne({ _id: orderId })
    if (!order) {
      return res.status(404).json({ error: "Order not found" })
    }

    await ordersCollection.updateOne({ _id: orderId }, { $set: { status, updatedAt: new Date() } })

    if (order.userEmail) {
      await emailService.sendOrderStatusUpdate(order, order.userEmail, status)
    }

    res.json({ success: true, message: "Order status updated" })
  } catch (error) {
    console.error("Order status update error:", error)
    res.status(500).json({ error: "Failed to update order status" })
  }
})

export default router
