const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/snippetController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createSnippetSchema,
  updateSnippetSchema,
  objectIdParamSchema,
  listSnippetsQuerySchema,
  createShareLinkSchema,
  shareTokenParamSchema,
  revokeShareLinkParamSchema,
} = require('../validators/schemas');

router.get('/', validate(listSnippetsQuerySchema, 'query'), getAllPublicSnippets);
router.get('/my-snippets', authMiddleware, validate(listSnippetsQuerySchema, 'query'), getMySnippets);
router.get('/shared/:token', validate(shareTokenParamSchema, 'params'), getSharedSnippet);

router.post('/', authMiddleware, validate(createSnippetSchema), createSnippet);
router.get('/:id', authMiddleware.optionalAuth, validate(objectIdParamSchema, 'params'), getSnippetById);
router.put(
  '/:id',
  authMiddleware,
  validate(objectIdParamSchema, 'params'),
  validate(updateSnippetSchema),
  updateSnippet
);
router.delete('/:id', authMiddleware, validate(objectIdParamSchema, 'params'), deleteSnippet);

router.get('/:id/revisions', authMiddleware.optionalAuth, validate(objectIdParamSchema, 'params'), getSnippetRevisions);
router.post('/:id/star', authMiddleware, validate(objectIdParamSchema, 'params'), toggleStarSnippet);
router.post('/:id/fork', authMiddleware, validate(objectIdParamSchema, 'params'), forkSnippet);

router.post(
  '/:id/share-links',
  authMiddleware,
  validate(objectIdParamSchema, 'params'),
  validate(createShareLinkSchema),
  createShareLink
);
router.get('/:id/share-links', authMiddleware, validate(objectIdParamSchema, 'params'), getShareLinks);
router.delete(
  '/:id/share-links/:token',
  authMiddleware,
  validate(revokeShareLinkParamSchema, 'params'),
  revokeShareLink
);

module.exports = router;