const Product = require("../models/Product.Model");

exports.luxuryitem = async (req, res) => {
  try {
    const items = await Product.find({ brand: "luxury" });
     res.json(items);
  } catch (err) {
    console.error("Error fetching luxury items:", err);
    res.status(500).json({ error: "Failed to fetch luxury items" });
  }
};


exports.exclusiveitem  = async (req, res) => {
  try {
    const items = await Product.find({ brand: "exclusive" });
    res.json(items); // send the response to client
  } catch (err) {
    console.error("Error fetching luxury items:", err);
    res.status(500).json({ error: "Failed to fetch luxury items" });
  }
};

exports.getGeneralItems = async (req, res) => {
  try {
    const items = await Product.find({ brand: "general" });
    res.json(items); // send the response to client
  } catch (err) {
    console.error("Error fetching luxury items:", err);
    res.status(500).json({ error: "Failed to fetch luxury items" });
  }
};

exports.kalapuri  = async (req, res) => {
  try {
    const items = await Product.find({ brand: "kolhapuri" });
    res.json(items); // send the response to client
  } catch (err) {
    console.error("Error fetching luxury items:", err);
    res.status(500).json({ error: "Failed to fetch luxury items" });
  }
};
