const fs = require("fs/promises");
const path = require("path");
const cloudinary = require("cloudinary").v2;

function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function uploadImage({ buffer, filename, mimeType }) {
  if (cloudinaryConfigured()) {
    configureCloudinary();
    const base64 = buffer.toString("base64");
    const dataUri = `data:${mimeType};base64,${base64}`;
    const res = await cloudinary.uploader.upload(dataUri, {
      folder: process.env.CLOUDINARY_FOLDER || "civiceye",
      resource_type: "image",
      filename_override: filename,
      use_filename: true,
      unique_filename: true,
    });
    return { imageUrl: res.secure_url, provider: "cloudinary" };
  }

  const uploadsDir = path.join(process.cwd(), "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });
  const safeName = `${Date.now()}-${filename.replace(/[^\w.\-]+/g, "_")}`;
  const fullPath = path.join(uploadsDir, safeName);
  await fs.writeFile(fullPath, buffer);

  const publicBase = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
  const url = `${publicBase.replace(/\/+$/, "")}/uploads/${encodeURIComponent(safeName)}`;
  return { imageUrl: url, provider: "local" };
}

module.exports = { uploadImage };

