const sendToken = (user, statusCode, res) => {
  const token = user.getJwtToken();
  const userData = user.toObject();
  delete userData.password;

  res
    .status(statusCode)
    .cookie("token", token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "PRODUCTION" ? "none" : "lax",
      secure: process.env.NODE_ENV === "PRODUCTION",
      maxAge: 90 * 24 * 60 * 60 * 1000,
    })
    .json({
      success: true,
      user: userData,
      token,
    });
};

module.exports = sendToken;
