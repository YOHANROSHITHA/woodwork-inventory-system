const Wood = require('../models/Wood');

// @GET /api/wood - Get all wood types (public)
const getAllWood = async (req, res) => {
  try {
    const woods = await Wood.find({ isActive: true }).sort({ name: 1 });
    res.json(woods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/wood/all - Get all wood types including inactive (admin)
const getAllWoodAdmin = async (req, res) => {
  try {
    const woods = await Wood.find().sort({ name: 1 });
    res.json(woods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/wood - Add new wood type (admin)
const addWood = async (req, res) => {
  try {
    const { name, availableQuantity, unit, pricePerUnit, description } = req.body;

    const existing = await Wood.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'Wood type already exists' });
    }

    const wood = await Wood.create({
      name,
      availableQuantity: availableQuantity || 0,
      unit: unit || 'pieces',
      pricePerUnit: pricePerUnit || 0,
      description,
    });

    res.status(201).json(wood);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/wood/:id - Update wood (admin)
const updateWood = async (req, res) => {
  try {
    const wood = await Wood.findById(req.params.id);
    if (!wood) return res.status(404).json({ message: 'Wood not found' });

    const { name, availableQuantity, unit, pricePerUnit, description, isActive } = req.body;

    wood.name = name ?? wood.name;
    wood.availableQuantity = availableQuantity ?? wood.availableQuantity;
    wood.unit = unit ?? wood.unit;
    wood.pricePerUnit = pricePerUnit ?? wood.pricePerUnit;
    wood.description = description ?? wood.description;
    wood.isActive = isActive ?? wood.isActive;

    const updated = await wood.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/wood/:id - Delete wood (admin)
const deleteWood = async (req, res) => {
  try {
    const wood = await Wood.findByIdAndDelete(req.params.id);
    if (!wood) return res.status(404).json({ message: 'Wood not found' });
    res.json({ message: 'Wood type removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllWood, getAllWoodAdmin, addWood, updateWood, deleteWood };
