const IsoUser = require('../models/IsoUser');

exports.registerIso = async (req, res, next) => {
  try {
    const { name, email, phone, address, companyName, gstNumber } = req.body;
    const user = new IsoUser({ name, email, phone, address, companyName, gstNumber });
    await user.save();
    res.status(201).json({ message: 'ISO registration successful', user });
  } catch (err) { next(err); }
};

exports.getIsoUsers = async (req, res, next) => {
  try {
    const users = await IsoUser.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { next(err); }
};

exports.getIsoUser = async (req, res, next) => {
  try {
    const user = await IsoUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json(user);
  } catch (err) { next(err); }
};

exports.deleteIsoUser = async (req, res, next) => {
  try {
    await IsoUser.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
