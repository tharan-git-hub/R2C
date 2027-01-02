const mongoose = require('mongoose');
const Snippet = require('../models/Snippet');

const PUBLIC_SNIPPET_FIELDS = '_id title description language tags code isPublic createdAt userId';

const toObjectId = (id) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return new mongoose.Types.ObjectId(id);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

const buildTagRegexes = (tags) =>
  tags.map((tag) => new RegExp(`^${escapeRegex(tag)}$`, 'i'));

const getSortSpec = (sort = 'newest') => {
  switch (sort) {
    case 'oldest':
      return { createdAt: 1 };
    case 'title_asc':
      return { title: 1, createdAt: -1 };
    case 'title_desc':
      return { title: -1, createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
};

// searchMode 'text' uses the MongoDB text index (snippet_text_search) with
// relevance weights; 'regex' is the substring fallback used when the index is
// unavailable or matched nothing (e.g. partial code identifiers).
const buildFilterQuery = (baseFilter, queryParams = {}, searchMode = 'text') => {
  const filter = { ...baseFilter };

  if (queryParams.language) {
    filter.language = new RegExp(`^${escapeRegex(queryParams.language)}$`, 'i');
  }

  if (Array.isArray(queryParams.tags) && queryParams.tags.length > 0) {
    filter.tags = { $in: buildTagRegexes(queryParams.tags) };
  }

  if (queryParams.q) {
    if (searchMode === 'text') {
      filter.$text = { $search: queryParams.q };
    } else {
      const searchRegex = new RegExp(escapeRegex(queryParams.q), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { code: searchRegex },
        { tags: searchRegex },
      ];
    }
  }

  return filter;
};

const isTextIndexError = (error) =>
  error?.code === 27 || /text index required/i.test(error?.message || '');

const runSnippetQuery = ({ filter, queryParams, selectFields, populateAuthor }) => {
  const sortSpec =
    queryParams.sort === 'relevance'
      ? filter.$text
        ? { score: { $meta: 'textScore' } }
        : { createdAt: -1 }
      : getSortSpec(queryParams.sort);

  const query = Snippet.find(filter).sort(sortSpec);
  if (selectFields) {
    query.select(selectFields);
  }
  if (populateAuthor) {
    query.populate('userId', 'username profile.name');
  }
  if (queryParams.limit) {
    query.skip((queryParams.page - 1) * queryParams.limit).limit(queryParams.limit);
  }
  return query;
};

const executeSnippetList = async ({ baseFilter, queryParams = {}, selectFields, populateAuthor }) => {
  const useMeta = queryParams.meta === 'true';
  const page = queryParams.page || 1;
  const limit = queryParams.limit || (useMeta ? 9 : undefined);
  const runParams = { ...queryParams, page, limit };

  const load = async (searchMode) => {
    const filter = buildFilterQuery(baseFilter, queryParams, searchMode);
    const snippetsPromise = runSnippetQuery({ filter, queryParams: runParams, selectFields, populateAuthor });
    if (!useMeta) {
      return { snippets: await snippetsPromise, filter };
    }
    const [snippets, total] = await Promise.all([
      snippetsPromise,
      Snippet.countDocuments(filter),
    ]);
    return { snippets, total, filter };
  };

  let result;
  try {
    result = await load('text');
  } catch (error) {
    // Fall back to regex when the text index is not built yet (e.g. cold serverless DB)
    if (!queryParams.q || !isTextIndexError(error)) {
      throw error;
    }
    result = await load('regex');
  }

  // Fall back to substring regex when the text index matched nothing,
  // so partial identifier matches (e.g. "debounce" -> "debouncedHandler") still work.
  const textMatchedNothing = useMeta ? result.total === 0 : result.snippets.length === 0;
  if (queryParams.q && result.filter.$text && textMatchedNothing) {
    result = await load('regex');
  }

  if (!useMeta) {
    return result.snippets;
  }

  return {
    snippets: result.snippets,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.max(1, Math.ceil(result.total / limit)),
    },
  };
};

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
    const result = await executeSnippetList({
      baseFilter: { userId: { $eq: userId } },
      queryParams: req.validatedQuery || {},
      populateAuthor: false,
    });
    res.json(result);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get my snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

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

const getAllPublicSnippets = async (req, res) => {
  try {
    const result = await executeSnippetList({
      baseFilter: { isPublic: true },
      queryParams: req.validatedQuery || {},
      selectFields: PUBLIC_SNIPPET_FIELDS,
      populateAuthor: true,
    });
    res.status(200).json(result);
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
  getAllPublicSnippets,
  buildFilterQuery,
  getSortSpec,
};
