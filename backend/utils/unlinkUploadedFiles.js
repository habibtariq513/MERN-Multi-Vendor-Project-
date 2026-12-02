const fs = require("fs");
const path = require("path");

const unlinkUploadedFiles = (fileTarget) => {
  if (!fileTarget) return;

  const files = Array.isArray(fileTarget) ? fileTarget : [fileTarget];

  for (const item of files) {
    const filePathOrUrl =
      typeof item === "string"
        ? item
        : item?.url || item?.path || item?.filename;

    if (!filePathOrUrl) continue;

    // Cloudinary URLs are hosted remotely and do not exist on local disk
    if (
      filePathOrUrl.startsWith("http://") ||
      filePathOrUrl.startsWith("https://")
    ) {
      continue;
    }

    const resolvedPath = path.isAbsolute(filePathOrUrl)
      ? filePathOrUrl
      : path.join(__dirname, "../uploads", path.basename(filePathOrUrl));

    if (fs.existsSync(resolvedPath)) {
      try {
        fs.unlinkSync(resolvedPath);
      } catch (err) {
        // Ignore cleanup errors on read-only/serverless environments
      }
    }
  }
};

module.exports = { unlinkUploadedFiles };