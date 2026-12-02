const fs = require("fs");
const path = require("path");

const unlinkUploadedFiles = (fileTarget) => {
  if (fileTarget == null) return;

  const files = Array.isArray(fileTarget) ? fileTarget : [fileTarget];

  for (const item of files) {
    const filePathOrUrl =
      typeof item === "string" ? item : item?.url || item?.path || item?.filename;

    if (typeof filePathOrUrl !== "string" || !filePathOrUrl) continue;

    if (/^https?:\/\//i.test(filePathOrUrl)) continue;

    const filename = path.basename(filePathOrUrl);
    if (!filename || filename === "." || filename === "..") continue;

    const resolvedPath = path.join(__dirname, "../uploads", filename);
    try {
      if (fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "EROFS") {
        throw error;
      }
    }
  }
};

module.exports = { unlinkUploadedFiles };