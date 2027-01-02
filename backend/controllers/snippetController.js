const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Snippet = require('../models/Snippet');
const SnippetRevision = require('../models/SnippetRevision');
const ShareLink = require('../models/ShareLink');

const PUBLIC_SNIPPET_FIELDS =
  '_id title description language tags code isPublic createdAt updatedAt userId stars forkedFrom forkCount';

const formatSnippetResponse = (snippet, viewerId) => {
  const obj = typeof snippet.toObject === 'function' ? snippet.toObject() : { ...snippet };
  const stars = Array.isArray(obj.stars) ? obj.stars : [];
  const starCount = stars.length;
  const isStarred = viewerId
    ? stars.some((starUserId) => starUserId.toString() === viewerId)
    : false;
  delete obj.stars;
  return {
    ...obj,
    starCount,
    isStarred,
    forkCount: obj.forkCount || 0,
  };
};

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
  let sortSpec;
  if (queryParams.sort === 'relevance') {
    sortSpec = filter.$text ? { score: { $meta: 'textScore' } } : { createdAt: -1 };
  } else {
    sortSpec = getSortSpec(queryParams.sort);
  }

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
    const snippet = await Snippet.findById(req.params.id)
      .populate('userId', 'username profile.name')
      .populate('forkedFrom', '_id title language');
    const ownerId = snippet?.userId?._id?.toString() || snippet?.userId?.toString();
    if (!snippet || (ownerId !== req.user?.id && !snippet.isPublic)) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }
    res.json(formatSnippetResponse(snippet, req.user?.id));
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

    const contentChanged =
      (title !== undefined && title !== snippet.title) ||
      (code !== undefined && code !== snippet.code) ||
      (language !== undefined && language !== snippet.language) ||
      (description !== undefined && description !== (snippet.description || '')) ||
      (tags !== undefined && JSON.stringify(tags) !== JSON.stringify(snippet.tags || []));

    if (contentChanged) {
      const latest = await SnippetRevision.findOne({ snippetId: snippet._id })
        .sort({ version: -1 })
        .select('version');
      const nextVersion = (latest?.version || 0) + 1;
      await SnippetRevision.create({
        snippetId: snippet._id,
        userId: snippet.userId,
        version: nextVersion,
        title: snippet.title,
        code: snippet.code,
        language: snippet.language,
        description: snippet.description || '',
        tags: snippet.tags || [],
      });
    }

    if (title !== undefined) snippet.title = title;
    if (code !== undefined) snippet.code = code;
    if (language !== undefined) snippet.language = language;
    if (tags !== undefined) snippet.tags = tags;
    if (description !== undefined) snippet.description = description;
    if (isPublic !== undefined) snippet.isPublic = isPublic;

    await snippet.save();
    res.json(formatSnippetResponse(snippet, req.user.id));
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
    await Promise.all([
      SnippetRevision.deleteMany({ snippetId: snippet._id }),
      ShareLink.deleteMany({ snippetId: snippet._id }),
      snippet.deleteOne(),
    ]);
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
    if (Array.isArray(result)) {
      return res.status(200).json(result.map((item) => formatSnippetResponse(item, req.user?.id)));
    }
    return res.status(200).json({
      ...result,
      snippets: result.snippets.map((item) => formatSnippetResponse(item, req.user?.id)),
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get public snippets error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSnippetRevisions = async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id).select('userId isPublic');
    if (!snippet || (snippet.userId.toString() !== req.user?.id && !snippet.isPublic)) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }
    const revisions = await SnippetRevision.find({ snippetId: snippet._id })
      .sort({ version: -1 })
      .limit(50)
      .select('_id version title code language description tags createdAt');
    res.json(revisions);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get revisions error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const toggleStarSnippet = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const snippet = await Snippet.findById(req.params.id).select('userId isPublic stars');
    if (!snippet || (snippet.userId.toString() !== req.user.id && !snippet.isPublic)) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    const alreadyStarred = (snippet.stars || []).some((id) => id.toString() === req.user.id);
    const updateOp = alreadyStarred
      ? { $pull: { stars: userId } }
      : { $addToSet: { stars: userId } };

    const updated = await Snippet.findByIdAndUpdate(snippet._id, updateOp, { new: true }).select(
      'stars'
    );
    res.json({
      starred: !alreadyStarred,
      starCount: updated?.stars?.length || 0,
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Toggle star error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const forkSnippet = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const source = await Snippet.findById(req.params.id);
    if (!source || (source.userId.toString() !== req.user.id && !source.isPublic)) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    const forked = await Snippet.create({
      title: `${source.title} (fork)`.slice(0, 100),
      code: source.code,
      language: source.language,
      tags: source.tags || [],
      description: source.description || '',
      userId,
      isPublic: false,
      forkedFrom: source._id,
    });

    await Snippet.findByIdAndUpdate(source._id, { $inc: { forkCount: 1 } });
    res.status(201).json(formatSnippetResponse(forked, req.user.id));
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Fork snippet error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createShareLink = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const snippet = await Snippet.findById(req.params.id).select('userId');
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    const { expiresInHours } = req.body;
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

    const shareLink = await ShareLink.create({
      token,
      snippetId: snippet._id,
      createdBy: userId,
      expiresAt,
    });

    res.status(201).json({
      token: shareLink.token,
      expiresAt: shareLink.expiresAt,
      createdAt: shareLink.createdAt,
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Create share link error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getShareLinks = async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id).select('userId');
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    const links = await ShareLink.find({
      snippetId: snippet._id,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .select('token expiresAt createdAt');

    res.json(links);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get share links error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const revokeShareLink = async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id).select('userId');
    if (!snippet || snippet.userId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Snippet not found or unauthorized' });
    }

    const deleted = await ShareLink.findOneAndDelete({
      snippetId: snippet._id,
      token: { $eq: req.params.token },
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Share link not found' });
    }
    res.json({ message: 'Share link revoked' });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Revoke share link error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSharedSnippet = async (req, res) => {
  try {
    const link = await ShareLink.findOne({ token: { $eq: req.params.token } });
    if (!link) {
      return res.status(404).json({ message: 'Share link not found or revoked' });
    }
    if (link.expiresAt.getTime() <= Date.now()) {
      return res.status(410).json({ message: 'Share link has expired' });
    }

    const snippet = await Snippet.findById(link.snippetId)
      .select(PUBLIC_SNIPPET_FIELDS)
      .populate('userId', 'username profile.name');
    if (!snippet) {
      return res.status(404).json({ message: 'Snippet no longer exists' });
    }

    res.json({
      ...formatSnippetResponse(snippet, null),
      sharedExpiresAt: link.expiresAt,
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get shared snippet error:`, error);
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
  getSnippetRevisions,
  toggleStarSnippet,
  forkSnippet,
  createShareLink,
  getShareLinks,
  revokeShareLink,
  getSharedSnippet,
  buildFilterQuery,
  getSortSpec,
  formatSnippetResponse,
};
