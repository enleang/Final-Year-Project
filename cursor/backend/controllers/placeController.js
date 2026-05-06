import mongoose from "mongoose";
import Place from "../models/Place.js";

const getAllPlaces = async (req, res) => {
  try {
    const { state, category, search, featured, includeCustom } = req.query;

    const filter = {};

    // By default, Explore should NOT show custom places.
    // Custom places are personal/private user-added locations.
    if (includeCustom !== "true") {
      filter.isCustom = { $ne: true };
    }

    filter.isPrivate = { $ne: true };

    if (state && state !== "All") {
      filter.state = new RegExp(`^${state}$`, "i");
    }

    if (category && category !== "All") {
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
        { locationName: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const places = await Place.find(filter).sort({
      featured: -1,
      state: 1,
      name: 1,
    });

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
      openingHours,
      phone,
      website,
      duration,
      bestTimeToVisit,
      tags,
      featured,
      isPrivate,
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
      openingHours,
      phone,
      website,
      duration,
      bestTimeToVisit,
      tags: Array.isArray(tags) ? tags : [],
      featured: featured === true || featured === "true",
      isPrivate: isPrivate === true || isPrivate === "true",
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

    if (updateData.isPrivate !== undefined) {
      updateData.isPrivate =
        updateData.isPrivate === true || updateData.isPrivate === "true";
    }

    if (updateData.tags && !Array.isArray(updateData.tags)) {
      updateData.tags = [];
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

export {
  getAllPlaces,
  getPlaceById,
  createPlace,
  updatePlace,
  deletePlace,
};