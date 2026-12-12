const authCookieOptions = require("./authCookieOptions");

const sendToken = (user, statusCode, res) => {
  const token = user.getJwtToken();
  const userData = user.toObject();
  delete userData.password;

  res
    .status(statusCode)
    .cookie(
      "token",
      token,
      authCookieOptions({
        maxAge: 90 * 24 * 60 * 60 * 1000,
      })
    )
    .json({
      success: true,
      user: userData,
      token,
    });
};

module.exports = sendToken;
