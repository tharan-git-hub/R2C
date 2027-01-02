const express = require('express');
const router = express.Router();
const {
  createSnippet,
  getMySnippets,
  getSnippetById,
  updateSnippet,
  deleteSnippet,
  searchSnippets,
  searchPublicSnippets,
  getAllPublicSnippets,
} = require('../controllers/snippetController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createSnippetSchema,
  updateSnippetSchema,
  objectIdParamSchema,
  tagsQuerySchema,
} = require('../validators/schemas');

router.get('/', getAllPublicSnippets);

router.get('/my-snippets', authMiddleware, getMySnippets);

router.get('/search2', validate(tagsQuerySchema, 'query'), searchPublicSnippets);
router.get('/search', authMiddleware, validate(tagsQuerySchema, 'query'), searchSnippets);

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

module.exports = router;