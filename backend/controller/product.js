const express = require("express");
const router = express.Router();
const Product = require("../model/product");
const Shop = require("../model/shop");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const { unlinkUploadedFiles } = require("../utils/unlinkUploadedFiles");
const { upload } = require("../multer");
const { uploadBufferToCloudinary } = require("../utils/cloudinary");
const { isSeller } = require("../middleware/auth");
const { isAuthenticated } = require("../middleware/auth");
const { isAdmin } = require("../middleware/auth");

router.get(
  "/admin-all-products",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      products,
    });
  })
);

router.put(
  "/create-new-review",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { user, rating, comment, productId, orderId, _id } = req.body;
    const product = await Product.findById(productId);

    if (!product) {
      return next(new ErrorHandler("Product not found", 404));
    }

    const review = {
      user: user || req.user,
      rating: Number(rating),
      comment,
      productId,
    };
    const isReviewed = product.reviews.find(
      (rev) => String(rev.user?._id || rev.user) === String(req.user._id)
    );

    if (isReviewed) {
      isReviewed.rating = review.rating;
      isReviewed.comment = review.comment;
      isReviewed.user = review.user;
    } else {
      product.reviews.push(review);
    }

    let avg = 0;
    product.reviews.forEach((rev) => {
      avg += Number(rev.rating);
    });
    product.ratings =
      product.reviews.length > 0 ? avg / product.reviews.length : 0;

    await product.save({ validateBeforeSave: false });

    if (orderId) {
      const Order = require("../model/order");
      const order = await Order.findById(orderId);
      if (order) {
        const itemId = _id || productId;
        order.cart.forEach((item) => {
          if (
            String(item._id || item.id || "") === String(itemId)
          ) {
            item.isReviewed = true;
          }
        });
        await order.save({ validateBeforeSave: false });
      }
    }

    res.status(200).json({
      success: true,
      message: "Reviewed succesfully!",
    });
  })
);

router.get(
  "/get-all-products",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await Product.find().sort({ createdAt: -1 });

      res.status(201).json({
        success: true,
        products,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  })
);

router.get(
  "/get-all-products-shop/:id",
  catchAsyncErrors(async (req, res) => {
    const products = await Product.find({ shopId: req.params.id });

    res.status(201).json({
      success: true,
      products,
    });
  })
);

router.post(
  "/create-product",
  isSeller,
  upload.array("images"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { shopId } = req.body;

      if (!shopId || String(req.seller._id) !== String(shopId)) {
        return next(new ErrorHandler("Shop Id is invalid!", 400));
      }

      const shop = await Shop.findById(shopId);

      if (!shop) {
        return next(new ErrorHandler("Shop Id is invalid!", 400));
      }

      const files = req.files || [];
      if (files.length === 0) {
        return next(new ErrorHandler("Please upload at least one product image", 400));
      }

      const uploadedImages = await Promise.all(
        files.map((file) =>
          uploadBufferToCloudinary(file.buffer, "multi-vendor/products")
        )
      );
      const productData = {
        ...req.body,
        images: uploadedImages.map((image) => image.secure_url),
        shop,
      };
      const product = await Product.create(productData);

      res.status(201).json({
        success: true,
        product,
      });
    } catch (error) {
      if (error.name === "ValidationError") {
        return next(new ErrorHandler(error.message, 400));
      }
      return next(error);
    }
  })
);

router.delete(
  "/delete-shop-product/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const productId = req.params.id;
    const productData = await Product.findById(productId);

    if (!productData) {
      return next(new ErrorHandler("Product not found with this id!", 404));
    }

    if (String(productData.shopId) !== String(req.seller._id)) {
      return next(new ErrorHandler("You cannot delete this product", 403));
    }

    await unlinkUploadedFiles(productData.images || []);

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      return next(new ErrorHandler("Product not found with this id!", 404));
    }

    res.status(201).json({
      success: true,
      message: "Product Deleted successfully!",
    });
  })
);

module.exports = router;
