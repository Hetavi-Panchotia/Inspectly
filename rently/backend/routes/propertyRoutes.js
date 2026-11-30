const express = require("express");
const Property = require("../models/Property");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


// ADD PROPERTY
router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      address,
      propertyType,
      rent,
      description,
    } = req.body;

    if (
      !title ||
      !address ||
      !propertyType ||
      rent === undefined
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const property = await Property.create({
      owner: req.userId,
      title,
      address,
      propertyType,
      rent,
      description,
    });

    res.status(201).json({
      message: "Property added successfully",
      property,
    });
  } catch (error) {
    console.log("Add property error:", error);

    res.status(500).json({
      message: "Server error while adding property",
    });
  }
});


// GET ALL USER PROPERTIES
router.get("/", protect, async (req, res) => {
  try {
    const properties = await Property.find({
      owner: req.userId,
    }).sort({
      createdAt: -1,
    });

    res.json({
      properties,
    });
  } catch (error) {
    console.log("Get properties error:", error);

    res.status(500).json({
      message: "Server error while fetching properties",
    });
  }
});


// GET ONE PROPERTY
router.get("/:id", protect, async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    res.json({
      property,
    });
  } catch (error) {
    console.log("Get property error:", error);

    res.status(500).json({
      message: "Server error while fetching property",
    });
  }
});


// UPDATE PROPERTY
router.put("/:id", protect, async (req, res) => {
  try {
    const {
      title,
      address,
      propertyType,
      rent,
      description,
    } = req.body;

    const property = await Property.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.userId,
      },
      {
        title,
        address,
        propertyType,
        rent,
        description,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    res.json({
      message: "Property updated successfully",
      property,
    });
  } catch (error) {
    console.log("Update property error:", error);

    res.status(500).json({
      message: "Server error while updating property",
    });
  }
});


// DELETE PROPERTY
router.delete("/:id", protect, async (req, res) => {
  try {
    const property = await Property.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    res.json({
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.log("Delete property error:", error);

    res.status(500).json({
      message: "Server error while deleting property",
    });
  }
});


module.exports = router;