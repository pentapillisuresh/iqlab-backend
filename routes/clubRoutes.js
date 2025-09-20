const express = require("express");
const router = express.Router();
const clubCtrl = require("../controllers/clubController");
const upload = require("../middleware/upload");
const auth = require("../middleware/authMiddleware");

// --- Admin ---
router.post("/subfields/:categoryId", auth, upload.single("image"), clubCtrl.addSubfield);


// --- Categories ---
router.get("/categories", clubCtrl.getCategories); // ✅ all categories
router.get("/categories-with-subfields", clubCtrl.getCategoriesWithSubfields); // ✅ categories + subfields

// --- User ---
router.get("/subcategories", clubCtrl.getSubcategories); // ✅ subcategories by categoryId
router.post("/register", clubCtrl.registerClubUser); // ✅ register user
router.get("/users", auth, clubCtrl.getClubUsers); // ✅ all users (admin)
router.get("/user/:id", auth, clubCtrl.getClubUser); // ✅ single user (admin)

module.exports = router;
