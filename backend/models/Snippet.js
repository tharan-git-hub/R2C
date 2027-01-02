const mongoose = require('mongoose');

const snippetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    tags: [{ type: String }],
    description: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPublic: { type: Boolean, default: false },
    stars: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    forkedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Snippet', default: null },
    forkCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

snippetSchema.index({ userId: 1, createdAt: -1 });
snippetSchema.index({ isPublic: 1, createdAt: -1 });
snippetSchema.index({ tags: 1 });
snippetSchema.index(
  { title: 'text', tags: 'text', description: 'text', code: 'text' },
  {
    name: 'snippet_text_search',
    weights: { title: 10, tags: 5, description: 3, code: 1 },
    // Prevent MongoDB from treating our programming-language field as a natural-language override
    language_override: 'textLanguage',
    default_language: 'english',
  }
);

module.exports = mongoose.model('Snippet', snippetSchema);