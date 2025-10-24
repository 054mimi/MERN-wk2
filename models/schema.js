const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid'); // for custom id

const prodSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, default: uuidv4 }, // optional custom id
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    inStock: { type: Boolean, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', prodSchema);
