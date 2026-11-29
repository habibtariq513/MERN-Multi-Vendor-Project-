const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const User = require("../model/user");
const router = express.Router();
const { upload } = require("../multer");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const sendToken = require("../utils/jwtToken");
const { isAuthenticated } = require("../middleware/auth");
const { isAdmin } = require("../middleware/auth");

router.get(
  "/admin-all-users",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      users,
    });
  })
);

router.delete(
  "/delete-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }
    res.status(200).json({
      success: true,
      message: "User deleted successfully!",
    });
  })
);

router.get(
  "/get-user",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  })
);

router.post(
  "/login-user",
  catchAsyncErrors(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorHandler("Please provide your email and password", 400));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }

    const passwordMatches = await user.comparePassword(password);
    if (!passwordMatches) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }

    return sendToken(user, 200, res);
  })
);

router.post(
  "/create-user",
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "avatar", maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const uploadedFile = req.files?.file?.[0] || req.files?.avatar?.[0];

      const userEmail = await User.findOne({ email });

      if (userEmail) {
        if (uploadedFile) {
          const filename = path.basename(uploadedFile.filename);
          const filePath = path.join(__dirname, "../uploads", filename);
          fs.unlink(filePath, (err) => {
            if (err) {
              console.log(err);
              return next(new ErrorHandler("Error deleting file", 500));
            }
            return next(new ErrorHandler("User already exists", 400));
          });
          return;
        }
        return next(new ErrorHandler("User already exists", 400));
      }

      const user = {
        name,
        email,
        password: await bcrypt.hash(password, 10),
        ...(uploadedFile && {
          avatar: {
            public_id: path.basename(uploadedFile.filename),
            url: path.basename(uploadedFile.filename),
          },
        }),
      };

      const activationToken = createActivationToken(user);
      const frontendUrl =
        req.get("origin") ||
        process.env.FRONTEND_URL ||
        "http://localhost:5173";
      const activationUrl = `${frontendUrl}/activation/${activationToken}`;

      try {
        await sendMail({
          email: user.email,
          subject: "Activate your account",
          message: `Hello ${user.name}, please click on the link to activate your account: ${activationUrl}`,
        });
        res.status(201).json({
          success: true,
          message: `Please check your email:- ${user.email} to activate your account!`,
        });
      } catch (error) {
        return next(new ErrorHandler(error.message, 500));
      }
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  }
);

// create activation token
const createActivationToken = (user) => {
  return jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};

// activate user
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;

      const newUser = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET
      );

      if (!newUser) {
        return next(new ErrorHandler("Invalid token", 400));
      }
      const { name, email, password, avatar } = newUser;

      let user = await User.findOne({ email });

      if (user) {
        return next(new ErrorHandler("User already exists", 400));
      }

      user = await User.create({
        name,
        email,
        avatar,
        password,
      });

      sendToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.put(
  "/update-user-info",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { email, password, phoneNumber, name } = req.body;
    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return next(new ErrorHandler("Please provide the correct information", 400));
    }

    user.name = name;
    user.email = email;
    user.phoneNumber = phoneNumber;
    await user.save();

    res.status(201).json({
      success: true,
      user,
    });
  })
);

router.put(
  "/update-avatar",
  isAuthenticated,
  upload.single("file"),
  catchAsyncErrors(async (req, res, next) => {
    if (!req.file) {
      return next(new ErrorHandler("Please upload a profile image", 400));
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    if (user.avatar?.url) {
      const oldFilename = path.basename(user.avatar.url);
      const oldFilePath = path.join(__dirname, "../uploads", oldFilename);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    const filename = path.basename(req.file.filename);
    user.avatar = {
      public_id: filename,
      url: filename,
    };
    await user.save();

    res.status(201).json({
      success: true,
      user,
    });
  })
);

router.put(
  "/update-user-addresses",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    const sameTypeAddress = user.addresses.find(
      (address) => address.addressType === req.body.addressType
    );
    if (sameTypeAddress) {
      return next(
        new ErrorHandler(`${req.body.addressType} address already exists`, 400)
      );
    }

    const existsAddress = user.addresses.find(
      (address) =>
        address.country === req.body.country &&
        address.city === req.body.city &&
        address.address1 === req.body.address1 &&
        address.address2 === req.body.address2 &&
        address.zipCode === Number(req.body.zipCode)
    );
    if (existsAddress) {
      return next(new ErrorHandler("Address already exists", 400));
    }

    user.addresses.push({
      ...req.body,
      zipCode: Number(req.body.zipCode),
    });
    await user.save();

    res.status(201).json({
      success: true,
      user,
    });
  })
);

router.delete(
  "/delete-user-address/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const userId = req.user.id;
    await User.updateOne(
      { _id: userId },
      { $pull: { addresses: { _id: req.params.id } } }
    );
    const user = await User.findById(userId);

    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    res.status(201).json({
      success: true,
      user,
    });
  })
);

router.put(
  "/update-user-password",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    const isPasswordMatched = await user.comparePassword(oldPassword);
    if (!isPasswordMatched) {
      return next(new ErrorHandler("Old password is incorrect!", 400));
    }
    if (newPassword !== confirmPassword) {
      return next(
        new ErrorHandler("Password doesn't matched with each other!", 400)
      );
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully!",
    });
  })
);

// log out user
router.get(
  "/logout",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "PRODUCTION" ? "none" : "lax",
        secure: process.env.NODE_ENV === "PRODUCTION",
      });
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
