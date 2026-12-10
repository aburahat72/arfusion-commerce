import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import dotenv from "dotenv";
import { createServer } from "node:http";

dotenv.config();

import express from "express";
import connectDB from "./src/config/db.js";

// API rate limiter middleware
import { apiLimiter } from "./src/middleware/rateLimit.middleware.js";

import customerAuthRoutes from "./src/routes/customerAuth.routes.js";
import adminAuthRoutes from "./src/routes/adminAuth.routes.js";
import adminCustomerRoutes from "./src/routes/adminCustomer.routes.js";

import productRoutes from "./src/routes/product.routes.js";
import categoryRoutes from "./src/routes/category.routes.js";
import bannerRoutes from "./src/routes/banner.routes.js";

import cartRoutes from "./src/routes/cart.routes.js";
import orderRoutes from "./src/routes/order.routes.js";
import paymentRoutes from "./src/routes/payment.routes.js";
import wishlistRoutes from "./src/routes/wishlist.routes.js";
import reviewRoutes from "./src/routes/review.routes.js";
import supportRoutes from "./src/routes/support.routes.js";
import addressRoutes from "./src/routes/address.routes.js";
import couponRoutes from "./src/routes/coupon.routes.js";
import dashboardRoutes from "./src/routes/dashboard.routes.js";
import analyticsRoutes from "./src/routes/analytics.routes.js";
import returnRoutes from "./src/routes/return.routes.js";
import inventoryRoutes from "./src/routes/inventory.routes.js";
import notificationRoutes from "./src/routes/notification.routes.js";
import dealOfTheDayRoutes from "./src/routes/dealOfTheDay.routes.js";
import homepageStatisticsRoutes from "./src/routes/homepageStatistics.routes.js";
import { initializeSocket } from "./src/realtime/socket.server.js";

const app = express();

// =====================================================
// Security middleware
// =====================================================

app.use(helmet());

// =====================================================
// CORS
// =====================================================

const allowedOrigins = new Set(
  [process.env.CLIENT_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((origin) => origin.trim())
    .filter(Boolean),
);
if (allowedOrigins.size === 0) {
  allowedOrigins.add("http://localhost:5173");
}

const corsOptions = {
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  credentials: true,
};

app.use(cors(corsOptions));

// =====================================================
// Body parsers
// =====================================================

app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

// =====================================================
// Response compression
// =====================================================

// Compresses API responses to reduce response size
// and improve network performance.
app.use(compression());

// =====================================================
// HTTP request logging
// =====================================================

app.use(morgan("dev"));

// =====================================================
// Global API rate limiter
// =====================================================

// app.use("/api", apiLimiter);

// =====================================================
// Routes
// =====================================================

app.use("/api/auth/customer", customerAuthRoutes);

app.use("/api/auth/admin", adminAuthRoutes);

app.use("/api/admin/customers", adminCustomerRoutes);

app.use("/api/products", productRoutes);

app.use("/api/banners", bannerRoutes);

// =====================================================
// CATEGORY ROUTES
// =====================================================

app.use("/api/categories", categoryRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/addresses", addressRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/support", supportRoutes);

app.use("/api/coupons", couponRoutes);

app.use("/api/returns", returnRoutes);

app.use("/api/inventory", inventoryRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/deals", dealOfTheDayRoutes);

app.use("/api/homepage-statistics", homepageStatisticsRoutes);

// =====================================================
// Admin dashboard routes
// =====================================================

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/analytics", analyticsRoutes);

// =====================================================
// Home Route
// =====================================================

app.get("/", (req, res) => {
  res.send("Welcome to ARFusion Commerce API");
});

// =====================================================
// Server
// =====================================================

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);
initializeSocket(httpServer, corsOptions);

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

startServer();
