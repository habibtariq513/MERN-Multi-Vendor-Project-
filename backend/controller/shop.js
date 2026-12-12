const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const Shop = require("../model/shop");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const { upload } = require("../multer");
const sendShopToken = require("../utils/shopToken");
const { uploadBufferToCloudinary } = require("../utils/cloudinary");
const authCookieOptions = require("../utils/authCookieOptions");
const { isSeller } = require("../middleware/auth");
const { isAuthenticated, isAdmin } = require("../middleware/auth");

router.get(
  "/admin-all-sellers",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res) => {
    const sellers = await Shop.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      sellers,
    });
  })
);

router.delete(
  "/delete-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const seller = await Shop.findByIdAndDelete(req.params.id);
    if (!seller) {
      return next(new ErrorHandler("Seller not found", 404));
    }
    res.status(200).json({
      success: true,
      message: "Seller deleted successfully!",
    });
  })
);

router.post("/create-shop", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorHandler("Please upload a shop avatar", 400));
    }

    const { email, name, password, address, phoneNumber, zipCode } = req.body;
    const sellerEmail = await Shop.findOne({ email });

    if (sellerEmail) {
      return next(
        new ErrorHandler("A shop already exists with this email address", 400)
      );
    }

    const uploaded = await uploadBufferToCloudinary(
      req.file.buffer,
      "multi-vendor/shops"
    );

    const seller = {
      name,
      email,
      password,
      avatar: {
        public_id: uploaded.public_id,
        url: uploaded.secure_url,
      },
      address,
      phoneNumber,
      zipCode,
    };

    const activationToken = createActivationToken(seller);
    const frontendUrl =
      req.get("origin") ||
      process.env.FRONTEND_URL ||
      "http://localhost:5173";
    const activationUrl = `${frontendUrl}/seller/activation/${activationToken}`;

    await sendMail({
      email: seller.email,
      subject: "Activate your Shop",
      message: `Hello ${seller.name}, please click on the link to activate your shop: ${activationUrl}`,
    });

    res.status(201).json({
      success: true,
      message: `please check your email:- ${seller.email} to activate your shop!`,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

const createActivationToken = (seller) => {
  return jwt.sign(seller, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};

router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;
      const newSeller = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET
      );

      if (!newSeller) {
        return next(new ErrorHandler("Invalid token", 400));
      }

      const {
        name,
        email,
        password,
        avatar,
        zipCode,
        address,
        phoneNumber,
      } = newSeller;
      const seller = await Shop.findOne({ email });

      if (seller) {
        return next(
          new ErrorHandler("A shop already exists with this email address", 400)
        );
      }

      const createdShop = await Shop.create({
        name,
        email,
        avatar,
        password,
        zipCode,
        address,
        phoneNumber,
      });

      sendShopToken(createdShop, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.post(
  "/login-shop",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(new ErrorHandler("Please provide the all fields!", 400));
      }

      const user = await Shop.findOne({ email }).select("+password");

      if (!user) {
        return next(new ErrorHandler("User doesn't exists!", 400));
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct information", 400)
        );
      }

      sendShopToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// load shop
router.get(
  "/getSeller",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);

      if (!seller) {
        return next(new ErrorHandler("User doesn't exists", 400));
      }

      res.status(200).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.put(
  "/update-shop-info",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const { name, description, address, phoneNumber, zipCode } = req.body;

    if (!name?.trim() || !address?.trim()) {
      return next(new ErrorHandler("Shop name and address are required", 400));
    }

    const parsedPhoneNumber = Number(phoneNumber);
    const parsedZipCode = Number(zipCode);
    if (!Number.isFinite(parsedPhoneNumber) || !Number.isFinite(parsedZipCode)) {
      return next(
        new ErrorHandler("Please provide a valid phone number and zip code", 400)
      );
    }

    const shop = await Shop.findById(req.seller._id);
    if (!shop) {
      return next(new ErrorHandler("Shop doesn't exist", 404));
    }

    shop.name = name.trim();
    shop.description = description?.trim() || "";
    shop.address = address.trim();
    shop.phoneNumber = parsedPhoneNumber;
    shop.zipCode = parsedZipCode;
    await shop.save();

    res.status(200).json({
      success: true,
      seller: shop,
    });
  })
);

router.get(
  "/logout",
  catchAsyncErrors(async (req, res) => {
    res.cookie(
      "seller_token",
      null,
      authCookieOptions({ expires: new Date(Date.now()) })
    );
    res.status(201).json({
      success: true,
      message: "Log out successful!",
    });
  })
);

router.get(
  "/get-shop-info/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const shop = await Shop.findById(req.params.id);

      if (!shop) {
        return next(new ErrorHandler("Shop not found", 404));
      }

      const shopData =
        typeof shop.toObject === "function" ? shop.toObject() : { ...shop };
      delete shopData.password;
      delete shopData.resetPasswordToken;
      delete shopData.resetPasswordTime;

      res.status(201).json({
        success: true,
        shop: shopData,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;