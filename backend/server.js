//const testEmailRoutes = require("./routes/testEmail");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const placesRoutes = require("./routes/placesRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");
const geocodeRoutes = require("./routes/geocodeRoutes");
const tripRoutes = require("./routes/tripRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const hotelbedsRoutes = require("./routes/hotelbedsRoutes");
const adminRoutes = require("./routes/adminRoutes");
dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

console.log("authRoutes:", typeof authRoutes);
console.log("placesRoutes:", typeof placesRoutes);
console.log("itineraryRoutes:", typeof itineraryRoutes);
console.log("geocodeRoutes:", typeof geocodeRoutes);
console.log("tripRoutes:", typeof tripRoutes);
console.log("bookingRoutes:", typeof bookingRoutes);
console.log("hotelbedsRoutes:", typeof hotelbedsRoutes);
console.log("adminRoutes:", typeof adminRoutes);
console.log("testEmailRoutes:", typeof testEmailRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/places", placesRoutes);
app.use("/api/itinerary", itineraryRoutes);
app.use("/api/geocode", geocodeRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/bookings",bookingRoutes);
app.use("/api/hotelbeds", hotelbedsRoutes);
app.use("/api/admin", adminRoutes);
//app.use("/api", testEmailRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});