const express = require('express');
const router = express.Router();
const {
  createSnippet,
  getMySnippets,
  getSnippetById,
  updateSnippet,
  deleteSnippet,
  getAllPublicSnippets,
} = require('../controllers/snippetController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createSnippetSchema,
  updateSnippetSchema,
  objectIdParamSchema,
  listSnippetsQuerySchema,
} = require('../validators/schemas');

router.get('/', validate(listSnippetsQuerySchema, 'query'), getAllPublicSnippets);

router.get('/my-snippets', authMiddleware, validate(listSnippetsQuerySchema, 'query'), getMySnippets);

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