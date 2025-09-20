const ClubCategory = require("../models/ClubCategory");
const ClubSubfield = require("../models/ClubSubfield");
const ClubUser = require("../models/ClubUser");

// ✅ Seed 4 static categories (called in server.js after DB connect)
exports.seedCategories = async () => {
  const staticCategories = [
    { name: "For Professionals & Entrepreneurs", description: "Business and professional growth" },
    { name: "For Adventure & Personal Growth", description: "Travel, adventure, and self development" },
    { name: "For Community & Relationships", description: "Social and cultural activities" },
    { name: "Sports & Recreation Club", description: "Sports and recreation" },
  ];

  for (const cat of staticCategories) {
    const exists = await ClubCategory.findOne({ name: cat.name });
    if (!exists) await ClubCategory.create(cat);
  }
};

// ✅ Get all categories (for frontend dropdown)
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await ClubCategory.find().lean();
    res.json(categories.map(c => ({
      id: c._id,
      name: c.name,
      description: c.description
    })));
  } catch (err) { next(err); }
};

// ✅ Get categories + subfields in one call (optional)
exports.getCategoriesWithSubfields = async (req, res, next) => {
  try {
    const categories = await ClubCategory.find().lean();
    const cats = await Promise.all(categories.map(async c => {
      const subs = await ClubSubfield.find({ category: c._id }).lean();
      return { ...c, subfields: subs };
    }));
    res.json(cats);
  } catch (err) { next(err); }
};

// ✅ Add subfield (Admin)
exports.addSubfield = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { name, description, amount } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    // ensure category exists
    const categoryExists = await ClubCategory.findById(categoryId);
    if (!categoryExists) return res.status(400).json({ message: "Invalid category" });

    const subfield = new ClubSubfield({
      category: categoryId,
      name,
      description,
      amount: Number(amount) || 0,
      imageUrl,
    });

    await subfield.save();
    res.status(201).json(await subfield.populate("category", "name"));
  } catch (err) {
    next(err);
  }
};

// ✅ Get subcategories by category
exports.getSubcategories = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    if (!categoryId) return res.status(400).json({ message: "categoryId is required" });

    const subs = await ClubSubfield.find({ category: categoryId }).lean();
    res.json(
      subs.map((s) => ({
        id: s._id,
        name: s.name,
        amount: s.amount,
        description: s.description,
        image: s.imageUrl,
      }))
    );
  } catch (err) {
    next(err);
  }
};

// ✅ Register user
exports.registerClubUser = async (req, res, next) => {
  try {
    const { name, email, phone, address, categoryId, subCategoryId } = req.body;

    // validation
    const categoryExists = await ClubCategory.findById(categoryId);
    if (!categoryExists) return res.status(400).json({ message: "Invalid category" });

    const subExists = await ClubSubfield.findById(subCategoryId);
    if (!subExists) return res.status(400).json({ message: "Invalid subcategory" });

    const user = new ClubUser({
      name,
      email,
      phone,
      address,
      category: categoryId,
      subfield: subCategoryId,
    });

    await user.save();
    res.status(201).json({ message: "Club Registration successful", user });
  } catch (err) {
    next(err);
  }
};

// ✅ Get all users (Admin)
exports.getClubUsers = async (req, res, next) => {
  try {
    const users = await ClubUser.find()
      .populate("category", "name")
      .populate("subfield", "name amount description");
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// ✅ Get single user
exports.getClubUser = async (req, res, next) => {
  try {
    const user = await ClubUser.findById(req.params.id)
      .populate("category", "name")
      .populate("subfield", "name amount description");

    if (!user) return res.status(404).json({ message: "Not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
};
