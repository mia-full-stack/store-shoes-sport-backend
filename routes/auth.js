import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { MongoClient, ObjectId } from "mongodb"
import { generateOauth2Url, validateGoogleOauthCode } from "../utils/googleAuth.js"

const router = express.Router()
const client = new MongoClient(process.env.MONGODB_URI)

router.get("/google", (req, res) => {
  try {
    const authUrl = generateOauth2Url()
    res.redirect(authUrl)
  } catch (error) {
    console.error("[v0] Google OAuth URL generation error:", error)
    res.redirect(`${process.env.FRONTEND_URL || "http://localhost:3000"}/login?error=oauth_failed`)
  }
})

router.get("/google/callback", async (req, res) => {
  try {
    const { code } = req.query

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL || "http://localhost:3000"}/login?error=no_code`)
    }

    console.log("[v0] Google OAuth callback - Processing code")

    // Validate the OAuth code and get user info
    const ticket = await validateGoogleOauthCode(code)
    const payload = ticket.getPayload()

    if (!payload) {
      throw new Error("Invalid token payload")
    }

    console.log("[v0] Google OAuth callback - User authenticated:", payload.email)

    await client.connect()
    const db = client.db("store-shoes-sport")
    const users = db.collection("users")

    // Check if user already exists
    let user = await users.findOne({ googleId: payload.sub })

    if (!user) {
      // Create new user
      const newUser = {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        avatar: payload.picture,
        createdAt: new Date(),
        shippingAddress: {
          street: "",
          city: "",
          postalCode: "",
          country: "",
        },
      }

      const result = await users.insertOne(newUser)
      user = { ...newUser, _id: result.insertedId }
    }

    const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    })

    console.log("[v0] JWT token created, redirecting to frontend")

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000"
    const redirectUrl = `${frontendUrl}/auth/callback?token=${token}`
    console.log("[v0] Redirecting to:", redirectUrl)

    res.redirect(redirectUrl)
  } catch (error) {
    console.error("[v0] Google OAuth callback error:", error)
    res.redirect(`${process.env.FRONTEND_URL || "http://localhost:3000"}/login?error=auth_failed`)
  }
})

// Regular login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    await client.connect()
    const db = client.db("store-shoes-sport")
    const users = db.collection("users")

    const user = await users.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: "Неверный email или пароль" })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Неверный email или пароль" })
    }

    const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" })

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Ошибка сервера" })
  }
})

// Register
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body

    console.log("[v0] Registration attempt for email:", email)

    await client.connect()
    const db = client.db("store-shoes-sport")
    const users = db.collection("users")

    // Check if user exists
    const existingUser = await users.findOne({ email })
    console.log(
      "[v0] Existing user found:",
      existingUser
        ? {
            id: existingUser._id,
            email: existingUser.email,
            isGuestUser: existingUser.isGuestUser,
            hasPassword: !!existingUser.password,
          }
        : null,
    )

    if (existingUser) {
      console.log("[v0] User exists, checking if guest user...")
      console.log("[v0] isGuestUser field:", existingUser.isGuestUser)
      console.log("[v0] isGuestUser type:", typeof existingUser.isGuestUser)

      // If user exists and is a guest user, convert to full account
      if (existingUser.isGuestUser === true) {
        console.log("[v0] Converting guest user to full account:", email)

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // Update guest user to full user
        const updateResult = await users.updateOne(
          { _id: existingUser._id },
          {
            $set: {
              password: hashedPassword,
              name: name || existingUser.name,
              isGuestUser: false,
              updatedAt: new Date(),
            },
          },
        )

        console.log("[v0] Update result:", updateResult)

        const token = jwt.sign({ userId: existingUser._id, email }, process.env.JWT_SECRET, { expiresIn: "7d" })

        return res.status(200).json({
          token,
          user: {
            id: existingUser._id,
            email,
            name: name || existingUser.name,
          },
          message: "Аккаунт успешно создан",
        })
      } else {
        // User exists and is not a guest
        console.log("[v0] User exists and is not a guest user")
        return res.status(400).json({ error: "Пользователь с таким email уже существует" })
      }
    }

    console.log("[v0] Creating new user...")

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const newUser = {
      email,
      password: hashedPassword,
      name,
      isGuestUser: false,
      createdAt: new Date(),
      shippingAddress: {
        street: "",
        city: "",
        postalCode: "",
        country: "",
      },
    }

    const result = await users.insertOne(newUser)

    const token = jwt.sign({ userId: result.insertedId, email }, process.env.JWT_SECRET, { expiresIn: "7d" })

    res.status(201).json({
      token,
      user: {
        id: result.insertedId,
        email,
        name,
      },
    })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({ error: "Ошибка сервера" })
  }
})

// Get current user
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "")
    if (!token) {
      return res.status(401).json({ error: "Токен не предоставлен" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    await client.connect()
    const db = client.db("store-shoes-sport")
    const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })

    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" })
    }

    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      shippingAddress: user.shippingAddress,
    })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(401).json({ error: "Неверный токен" })
  }
})

// Update profile
router.put("/update-profile", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "")
    if (!token) {
      return res.status(401).json({ error: "Токен не предоставлен" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const { name, shippingAddress } = req.body

    await client.connect()
    const db = client.db("store-shoes-sport")
    const users = db.collection("users")

    const updateData = {}
    if (name) updateData.name = name
    if (shippingAddress) updateData.shippingAddress = shippingAddress

    await users.updateOne({ _id: new ObjectId(decoded.userId) }, { $set: updateData })

    res.json({ message: "Профиль успешно обновлен" })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ error: "Ошибка сервера" })
  }
})

// Change password
router.put("/change-password", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "")
    if (!token) {
      return res.status(401).json({ error: "Токен не предоставлен" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const { currentPassword, newPassword } = req.body

    await client.connect()
    const db = client.db("store-shoes-sport")
    const users = db.collection("users")

    const user = await users.findOne({ _id: new ObjectId(decoded.userId) })
    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" })
    }

    // Check current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password)
    if (!isValidPassword) {
      return res.status(400).json({ error: "Неверный текущий пароль" })
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12)

    await users.updateOne({ _id: new ObjectId(decoded.userId) }, { $set: { password: hashedNewPassword } })

    res.json({ message: "Пароль успешно изменен" })
  } catch (error) {
    console.error("Change password error:", error)
    res.status(500).json({ error: "Ошибка сервера" })
  }
})

// Logout
router.post("/logout", (req, res) => {
  // Since we're using JWT tokens, logout is handled on the client side
  // by removing the token from localStorage
  res.json({ message: "Успешный выход" })
})

export default router
