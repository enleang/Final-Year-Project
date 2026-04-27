const mongoose = require("mongoose");
const Place = require("../models/Place");

const getAllPlaces = async (req, res) => {
  try {
    const { state, category, search, featured } = req.query;

    const filter = {};

    if (state) {
      filter.state = new RegExp(`^${state}$`, "i");
    }

    if (category) {
      filter.category = new RegExp(`^${category}$`, "i");
    }

    if (featured === "true") {
      filter.featured = { $in: [true, "true"] };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { state: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    console.log("req.query =", req.query);
    console.log("filter =", filter);

    const places = await Place.find(filter).sort({ createdAt: -1 });

    console.log("places found =", places.length);

    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch places",
      error: error.message,
    });
  }
};

const getPlaceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid place ID" });
    }

    const place = await Place.findById(id);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.status(200).json(place);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch place",
      error: error.message,
    });
  }
};

const createPlace = async (req, res) => {
  try {
    const {
      name,
      state,
      category,
      description,
      image,
      locationName,
      coordinates,
      estimatedCost,
      featured,
    } = req.body;

    if (
      !name ||
      !state ||
      !category ||
      !description ||
      !coordinates ||
      coordinates.lat === undefined ||
      coordinates.lng === undefined
    ) {
      return res.status(400).json({
        message:
          "name, state, category, description, coordinates.lat, and coordinates.lng are required",
      });
    }

    const newPlace = await Place.create({
      name,
      state,
      category,
      description,
      image,
      locationName,
      coordinates,
      estimatedCost,
      featured: featured === true || featured === "true",
    });

    res.status(201).json({
      message: "Place created successfully",
      place: newPlace,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create place",
      error: error.message,
    });
  }
};

const updatePlace = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (updateData.featured !== undefined) {
      updateData.featured =
        updateData.featured === true || updateData.featured === "true";
    }

    const updatedPlace = await Place.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedPlace) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.status(200).json({
      message: "Place updated successfully",
      place: updatedPlace,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update place",
      error: error.message,
    });
  }
};

const deletePlace = async (req, res) => {
  try {
    const deletedPlace = await Place.findByIdAndDelete(req.params.id);

    if (!deletedPlace) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.status(200).json({
      message: "Place deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete place",
      error: error.message,
    });
  }
};

module.exports = {
  getAllPlaces,
  getPlaceById,
  createPlace,
  updatePlace,
  deletePlace,
};