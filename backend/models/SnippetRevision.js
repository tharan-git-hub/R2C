const mongoose = require('mongoose');

const snippetRevisionSchema = new mongoose.Schema(
  {
    snippetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Snippet',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    version: {
      type: Number,
      required: true,
      min: 1,
    },
    title: { type: String, required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    description: { type: String, default: '' },
    tags: [{ type: String }],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

snippetRevisionSchema.index({ snippetId: 1, version: -1 }, { unique: true });

module.exports = mongoose.model('SnippetRevision', snippetRevisionSchema);
