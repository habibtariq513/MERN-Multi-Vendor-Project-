const requiresCrossSiteCookies = () =>
  Boolean(process.env.VERCEL) ||
  String(process.env.NODE_ENV || "").toLowerCase() === "production";

const authCookieOptions = (options = {}) => {
  const crossSite = requiresCrossSiteCookies();

  return {
    ...options,
    httpOnly: true,
    path: "/",
    sameSite: crossSite ? "none" : "lax",
    secure: crossSite,
  };
};

module.exports = authCookieOptions;
