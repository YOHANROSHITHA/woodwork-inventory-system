const Wood = require('../models/Wood');
const Order = require('../models/Order');
const { calculateWoodRequirements } = require('../utils/woodCalculator');

// @POST /api/plan/upload - Upload plan and get wood suggestions
const uploadPlan = async (req, res) => {
  try {
    const { length, width } = req.body;

    if (!length || !width) {
      return res.status(400).json({ message: 'Length and width are required' });
    }

    if (isNaN(length) || isNaN(width) || length <= 0 || width <= 0) {
      return res.status(400).json({ message: 'Length and width must be positive numbers' });
    }

    const planFile = req.file ? req.file.filename : null;

    // Calculate requirements
    const requirements = calculateWoodRequirements(length, width);

    // Fetch available wood from DB and match
    const allWoods = await Wood.find({ isActive: true });

    const woodMap = {};
    allWoods.forEach((w) => {
      woodMap[w.name] = { quantity: w.availableQuantity, unit: w.unit };
    });

    // Enrich requirements with availability
    const enrichedRequirements = requirements.map((req) => {
      const availableWood = req.woodOptions.map((woodName) => {
        const stock = woodMap[woodName];
        return {
          name: woodName,
          quantity: stock ? stock.quantity : 0,
          isSufficient: stock ? stock.quantity >= req.requiredQty : false,
          inStock: !!stock,
        };
      });

      return {
        ...req,
        availableWood,
      };
    });

    res.json({
      length: parseFloat(length),
      width: parseFloat(width),
      planFile,
      requirements: enrichedRequirements,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadPlan };
