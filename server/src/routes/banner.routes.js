const router = require('express').Router();
const Banner = require('../models/Banner');
const { protect, authorize } = require('../middleware/auth');

const admin = [protect, authorize('admin')];
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/', wrap(async (req, res) =>
  res.json({ items: await Banner.find({ active: true }).sort('-createdAt').limit(20) })));

router.get('/all', admin, wrap(async (req, res) =>
  res.json({ items: await Banner.find().sort('-createdAt') })));

router.post('/', admin, wrap(async (req, res) => {
  const { title, image, link } = req.body;
  res.status(201).json(await Banner.create({ title, image, link }));
}));

router.patch('/:id', admin, wrap(async (req, res) =>
  res.json(await Banner.findByIdAndUpdate(
    req.params.id, { active: Boolean(req.body.active) }, { new: true }))));

router.delete('/:id', admin, wrap(async (req, res) => {
  await Banner.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

module.exports = router;