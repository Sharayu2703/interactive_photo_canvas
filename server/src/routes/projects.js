import { Router } from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';

const router = Router();
const validImage = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find().select('-imageData').sort({ updatedAt: -1 }).limit(50).lean();
    res.json({ success: true, projects });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, imageData } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) return res.status(400).json({ success: false, message: 'Name is required (maximum 100 characters).' });
    if (typeof imageData !== 'string' || !validImage.test(imageData)) return res.status(400).json({ success: false, message: 'A valid PNG, JPEG or WebP data URL is required.' });
    const maxBytes = Number(process.env.MAX_IMAGE_BYTES || 12582912);
    const approximateBytes = Math.floor((imageData.length - imageData.indexOf(',') - 1) * 0.75);
    if (approximateBytes > maxBytes) return res.status(413).json({ success: false, message: 'Image is too large to save.' });
    const mimeType = imageData.slice(5, imageData.indexOf(';'));
    const project = await Project.create({ name: name.trim(), imageData, mimeType });
    res.status(201).json({ success: true, project: { _id: project._id, name: project.name, mimeType: project.mimeType, createdAt: project.createdAt } });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid project id.' });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    res.json({ success: true, project });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid project id.' });
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    res.json({ success: true, message: 'Project deleted.' });
  } catch (e) { next(e); }
});
export default router;
