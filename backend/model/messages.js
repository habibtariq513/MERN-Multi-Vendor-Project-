const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
  },
  text: {
    type: String,
  },
  sender: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  images: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Messages", messageSchema);
