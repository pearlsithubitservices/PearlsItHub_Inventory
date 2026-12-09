
const express = require("express");
const router = express.Router();

const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");

const {
  upload,
  uploadGallery,
  uploadSingle,
  uploadGalleryImages,
  deleteImage,
} = require("../../controller/Upload/upload");

router.use(protect, authorizeModule("Product Management"));

router.post("/single", (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      console.error("Single upload error:", err);
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
}, uploadSingle);

router.post("/gallery", (req, res, next) => {
  uploadGallery.array("images", 10)(req, res, (err) => {
    if (err) {
      console.error("Gallery upload error:", err);
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
}, uploadGalleryImages);

router.delete("/:publicId", deleteImage);

module.exports = router;
