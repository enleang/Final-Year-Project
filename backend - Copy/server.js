const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const placeRoutes = require("./routes/placesRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const geocodeRoutes = require("./routes/geocodeRoutes");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    swaggerOptions: {
      docExpansion: "full"
    }
  })
);

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use("/api/auth", authRoutes);
app.use("/api/places", placeRoutes);
app.use("/api/itinerary", itineraryRoutes);
app.use("/api/geocode",geocodeRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});