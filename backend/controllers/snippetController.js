const mongoose = require('mongoose');
const Snippet = require('../models/Snippet');

const isValidTagArray = (tags) =>
  Array.isArray(tags) && tags.every((tag) => typeof tag === 'string');

const createSnippet = async (req, res) => {
  try {
    const { title, code, language, tags, description, isPublic } = req.body;

    if (typeof title !== 'string' || title.trim().length === 0 || title.trim().length > 100) {
      return res.status(400).json({ message: 'Title is required and must be 100 characters or less' });
    }
    if (typeof code !== 'string' || code.trim().length === 0) {
      return res.status(400).json({ message: 'Code is required' });
    }
    if (typeof language !== 'string' || language.trim().length === 0) {
      return res.status(400).json({ message: 'Language is required' });
    }
    if (tags !== undefined && !isValidTagArray(tags)) {
      return res.status(400).json({ message: 'Tags must be an array of strings' });
    }
    if (description !== undefined && (typeof description !== 'string' || description.length > 500)) {
      return res.status(400).json({ message: 'Description must be a string of 500 characters or less' });
    }
    if (isPublic !== undefined && typeof isPublic !== 'boolean') {
      return res.status(400).json({ message: 'isPublic must be a boolean' });
    }

    const snippet = new Snippet({
      title: title.trim(),
      code,
      language: language.trim(),
      tags: tags ? tags.map((tag) => tag.trim()).filter(Boolean) : [],
      description: description || '',
      userId: req.user.id,
      isPublic: isPublic || false,
    });
    await snippet.save();
    res.status(201).json(snippet);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Create snippet error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const toObjectId = (id) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return new mongoose.Types.ObjectId(id);
};

const getMySnippets = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const query = Snippet.find({ userId: { $eq: userId } }).sort({ createdAt: -1 });
    const page = Number.parseInt(req.query.page, 10);
    const limit = Number.parseInt(req.query.limit, 10);
    if (Number.isInteger(page) && page > 0 && Number.isInteger(limit) && limit > 0) {
      const safeLimit = Math.min(limit, 100);
      query.skip((page - 1) * safeLimit).limit(safeLimit);
    }
    const snippets = await query;
    res.json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get my snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSnippetById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid snippet ID format' });
    }
    const snippet = await Snippet.findById(req.params.id);
    if (!snippet || (snippet.userId.toString() !== req.user?.id && !snippet.isPublic)) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }
    res.json(snippet);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get snippet by ID error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateSnippet = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid snippet ID format' });
    }

    const { title, code, language, tags, description, isPublic } = req.body;

    // Strict type and non-empty validation (prevents falsy bypass on "" / null)
    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0 || title.trim().length > 100)) {
      return res.status(400).json({ message: 'Title cannot be empty and must be 100 characters or less' });
    }
    if (code !== undefined && (typeof code !== 'string' || code.trim().length === 0)) {
      return res.status(400).json({ message: 'Code cannot be empty' });
    }
    if (language !== undefined && (typeof language !== 'string' || language.trim().length === 0)) {
      return res.status(400).json({ message: 'Language cannot be empty' });
    }
    if (tags !== undefined && !isValidTagArray(tags)) {
      return res.status(400).json({ message: 'Tags must be an array of strings' });
    }
    if (description !== undefined && (typeof description !== 'string' || description.length > 500)) {
      return res.status(400).json({ message: 'Description must be a string of 500 characters or less' });
    }
    if (isPublic !== undefined && typeof isPublic !== 'boolean') {
      return res.status(400).json({ message: 'isPublic must be a boolean' });
    }

    const snippet = await Snippet.findById(req.params.id);
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    // Explicitly update only allowed fields to prevent injection (like changing userId)
    if (title !== undefined) snippet.title = title.trim();
    if (code !== undefined) snippet.code = code;
    if (language !== undefined) snippet.language = language.trim();
    if (tags !== undefined) snippet.tags = tags.map((tag) => tag.trim()).filter(Boolean);
    if (description !== undefined) snippet.description = description;
    if (isPublic !== undefined) snippet.isPublic = isPublic;

    await snippet.save();
    res.json(snippet);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Update snippet error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteSnippet = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid snippet ID format' });
    }
    const snippet = await Snippet.findById(req.params.id);
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }
    await snippet.deleteOne();
    res.json({ message: 'Snippet deleted' });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Delete snippet error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

const buildTagSearchQuery = (tagsParam) => {
  if (typeof tagsParam !== 'string' || tagsParam.trim() === '') {
    return { error: 'Tags parameter is required' };
  }

  const tagArray = tagsParam.split(',').map((tag) => tag.trim()).filter(Boolean);
  if (tagArray.length === 0) {
    return { error: 'At least one valid tag is required' };
  }

  return {
    tagRegexes: tagArray.map((tag) => new RegExp(`^${escapeRegex(tag)}$`, 'i')),
  };
};

const searchSnippets = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const { tagRegexes, error } = buildTagSearchQuery(req.query.tags);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const snippets = await Snippet.find({
      userId: { $eq: userId },
      tags: { $in: tagRegexes },
    }).select('_id title description language tags code isPublic createdAt');
    res.json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Search snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const searchPublicSnippets = async (req, res) => {
  try {
    const { tagRegexes, error } = buildTagSearchQuery(req.query.tags);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const snippets = await Snippet.find({
      isPublic: true,
      tags: { $in: tagRegexes },
    }).select('_id title description language tags code isPublic createdAt');
    res.json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Search public snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllPublicSnippets = async (req, res) => {
  try {
    const query = Snippet.find({ isPublic: true })
      .sort({ createdAt: -1 })
      .select('_id title description language tags code isPublic createdAt');
    const page = Number.parseInt(req.query.page, 10);
    const limit = Number.parseInt(req.query.limit, 10);
    if (Number.isInteger(page) && page > 0 && Number.isInteger(limit) && limit > 0) {
      const safeLimit = Math.min(limit, 100);
      query.skip((page - 1) * safeLimit).limit(safeLimit);
    }
    const snippets = await query;
    res.status(200).json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get public snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createSnippet,
  getMySnippets,
  getSnippetById,
  updateSnippet,
  deleteSnippet,
  searchSnippets,
  searchPublicSnippets,
  getAllPublicSnippets,
};