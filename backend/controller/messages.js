const express = require("express");
const Conversation = require("../model/conversation");
const Messages = require("../model/messages");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload } = require("../multer");
const { isAuthenticated } = require("../middleware/auth");
const ErrorHandler = require("../utils/ErrorHandler");
const { uploadBufferToCloudinary } = require("../utils/cloudinary");

const router = express.Router();

router.post(
  "/create-new-conversation",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    let conversation = await Conversation.findOne({
      members: { $all: [req.user._id, req.body.userId] },
    });
    if (!conversation) {
      conversation = await Conversation.create({
        members: [req.user._id, req.body.userId],
        lastMessage: "",
      });
    }
    res.status(201).json({ success: true, conversation });
  })
);

router.get(
  "/get-conversations",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    const conversations = await Conversation.find({
      members: req.user._id,
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, conversations });
  })
);

router.get(
  "/get-messages/:conversationId",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    const messages = await Messages.find({
      conversationId: req.params.conversationId,
    }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, messages });
  })
);

router.post(
  "/create-new-message",
  isAuthenticated,
  upload.single("images"),
  catchAsyncErrors(async (req, res, next) => {
    const text = req.body.text || "";
    if (!req.file && !text.trim()) {
      return next(new ErrorHandler("Please add text or upload an image", 400));
    }

    const uploadedImage = req.file
      ? await uploadBufferToCloudinary(
          req.file.buffer,
          "multi-vendor/messages"
        )
      : null;
    const messageData = {
      conversationId: req.body.conversationId,
      text,
      sender: req.body.sender,
      ...(uploadedImage && { images: uploadedImage.secure_url }),
    };
    const message = await Messages.create(messageData);
    await Conversation.findByIdAndUpdate(req.body.conversationId, {
      lastMessage: text || "Sent an image",
      lastMessageId: message._id,
    });
    res.status(201).json({ success: true, message });
  })
);

module.exports = router;
