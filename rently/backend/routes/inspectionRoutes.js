const express = require("express");

const Inspection = require("../models/Inspection");
const Property = require("../models/Property");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


router.post("/", protect, async (req, res) => {
  try {
    const {
      property,
      title,
      notes,
      latitude,
      longitude,
      locationAddress,
      inspectionDate,
    } = req.body;

    if (!property || !title) {
      return res.status(400).json({
        message:
          "Property and inspection title are required",
      });
    }


    const existingProperty =
      await Property.findOne({
        _id: property,
        owner: req.userId,
      });

    if (!existingProperty) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const inspection =
      await Inspection.create({
        property,
        inspector: req.userId,
        title,
        notes,
        latitude,
        longitude,
        locationAddress,
        inspectionDate,
      });

    res.status(201).json({
      message: "Inspection created successfully",
      inspection,
    });
  } catch (error) {
    console.log(
      "Create inspection error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while creating inspection",
    });
  }
});


// GET ALL INSPECTIONS
router.get("/", protect, async (req, res) => {
  try {
    const inspections =
      await Inspection.find({
        inspector: req.userId,
      })
        .populate(
          "property",
          "title address propertyType"
        )
        .sort({
          createdAt: -1,
        });

    res.json({
      inspections,
    });
  } catch (error) {
    console.log(
      "Get inspections error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching inspections",
    });
  }
});


// GET ONE INSPECTION
router.get("/:id", protect, async (req, res) => {
  try {
    const inspection =
      await Inspection.findOne({
        _id: req.params.id,
        inspector: req.userId,
      }).populate(
        "property",
        "title address propertyType rent"
      );

    if (!inspection) {
      return res.status(404).json({
        message: "Inspection not found",
      });
    }

    res.json({
      inspection,
    });
  } catch (error) {
    console.log(
      "Get inspection error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching inspection",
    });
  }
});


// UPDATE INSPECTION
router.put("/:id", protect, async (req, res) => {
  try {
    const {
      title,
      notes,
      latitude,
      longitude,
      locationAddress,
      inspectionDate,
      status,
    } = req.body;

    const inspection =
      await Inspection.findOneAndUpdate(
        {
          _id: req.params.id,
          inspector: req.userId,
        },
        {
          title,
          notes,
          latitude,
          longitude,
          locationAddress,
          inspectionDate,
          status,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!inspection) {
      return res.status(404).json({
        message: "Inspection not found",
      });
    }

    res.json({
      message: "Inspection updated successfully",
      inspection,
    });
  } catch (error) {
    console.log(
      "Update inspection error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while updating inspection",
    });
  }
});


// DELETE INSPECTION
router.delete("/:id", protect, async (req, res) => {
  try {
    const inspection =
      await Inspection.findOneAndDelete({
        _id: req.params.id,
        inspector: req.userId,
      });

    if (!inspection) {
      return res.status(404).json({
        message: "Inspection not found",
      });
    }

    res.json({
      message:
        "Inspection deleted successfully",
    });
  } catch (error) {
    console.log(
      "Delete inspection error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while deleting inspection",
    });
  }
});


module.exports = router;