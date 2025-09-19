import dotenv from "dotenv"
dotenv.config()
import express from "express"
import cors from "cors"
import helmet from "helmet"
import compression from "compression"
import rateLimit from "express-rate-limit"
import net from "net"

// Import routes
import productsRouter from "./routes/products.js"
import cartRouter from "./routes/cart.js"
import ordersRouter from "./routes/orders.js"
import categoriesRouter from "./routes/categories.js"
import searchRouter from "./routes/search.js"
import usersRouter from "./routes/users.js"
import authRouter from "./routes/auth.js"
// import favoritesRouter from "./routes/favorites.js"

const app = express()
const PORT = process.env.PORT || 5000;

// const isPortAvailable = (port) => {
//   return new Promise((resolve) => {
//     const server = net.createServer()
//     server.listen(port, () => {
//       server.once("close", () => resolve(true))
//       server.close()
//     })
//     server.on("error", () => resolve(false))
//   })
// }

// const findAvailablePort = async (startPort) => {
//   let port = startPort
//   while (port < startPort + 100) {
//     if (await isPortAvailable(port)) {
//       return port
//     }
//     port++
//   }
//   throw new Error("No available ports found")
// }

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/search", searchRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
// app.use("/api/favorites", favoritesRouter)

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Sports Shoe Store API is running" })
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: "Something went wrong!" })
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" })
});

// const startServer = async () => {
//   try {
//     // Check if preferred port is available
//     if (!(await isPortAvailable(PORT))) {
//       console.log(`⚠️  Port ${PORT} is already in use, finding alternative...`)
//       PORT = await findAvailablePort(PORT + 1)
//       console.log(`✅ Found available port: ${PORT}`)
//     }

//     app.listen(PORT, () => {
//       console.log(`🚀 Sports Shoe Store API running on port ${PORT}`)
//       console.log(`📋 Health check: http://localhost:${PORT}/health`)
//       console.log(`🛍️  API Base URL: http://localhost:${PORT}/api`)
//     })
//   } catch (error) {
//     console.error("❌ Failed to start server:", error.message)
//     process.exit(1)
//   }
// }

// Start server

app.listen(PORT, () => {
  console.log(`🚀 Sports Shoes Store API running on port ${PORT}`);
  // console.log(`📋 Health check: http://localhost:${PORT}/health`);
  // console.log(`🛍️  API Base URL: http://localhost:${PORT}/api`);
});

// startServer()
export default app;