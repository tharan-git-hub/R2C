const mongoose = require('mongoose');
const Snippet = require('../models/Snippet');

const toObjectId = (id) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return new mongoose.Types.ObjectId(id);
};

const applyPagination = (query, queryParams) => {
  const page = Number.parseInt(queryParams.page, 10);
  const limit = Number.parseInt(queryParams.limit, 10);
  if (Number.isInteger(page) && page > 0 && Number.isInteger(limit) && limit > 0) {
    const safeLimit = Math.min(limit, 100);
    query.skip((page - 1) * safeLimit).limit(safeLimit);
  }
  return query;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

const buildTagRegexes = (tags) =>
  tags.map((tag) => new RegExp(`^${escapeRegex(tag)}$`, 'i'));

const createSnippet = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }

    const { title, code, language, tags, description, isPublic } = req.body;
    const snippet = new Snippet({
      title,
      code,
      language,
      tags,
      description,
      userId,
      isPublic,
    });
    await snippet.save();
    res.status(201).json(snippet);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Create snippet error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMySnippets = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const query = applyPagination(
      Snippet.find({ userId: { $eq: userId } }).sort({ createdAt: -1 }),
      req.query
    );
    const snippets = await query;
    res.json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get my snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const PUBLIC_SNIPPET_FIELDS = '_id title description language tags code isPublic createdAt userId';

const getSnippetById = async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id).populate('userId', 'username profile.name');
    const ownerId = snippet?.userId?._id?.toString() || snippet?.userId?.toString();
    if (!snippet || (ownerId !== req.user?.id && !snippet.isPublic)) {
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
    const { title, code, language, tags, description, isPublic } = req.body;
    const snippet = await Snippet.findById(req.params.id);
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    if (title !== undefined) snippet.title = title;
    if (code !== undefined) snippet.code = code;
    if (language !== undefined) snippet.language = language;
    if (tags !== undefined) snippet.tags = tags;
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

const searchSnippets = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const tagRegexes = buildTagRegexes(req.validatedQuery.tags);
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
    const tagRegexes = buildTagRegexes(req.validatedQuery.tags);
    const snippets = await Snippet.find({
      isPublic: true,
      tags: { $in: tagRegexes },
    })
      .sort({ createdAt: -1 })
      .select(PUBLIC_SNIPPET_FIELDS)
      .populate('userId', 'username profile.name');
    res.json(snippets);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Search public snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllPublicSnippets = async (req, res) => {
  try {
    const query = applyPagination(
      Snippet.find({ isPublic: true })
        .sort({ createdAt: -1 })
        .select(PUBLIC_SNIPPET_FIELDS)
        .populate('userId', 'username profile.name'),
      req.query
    );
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
