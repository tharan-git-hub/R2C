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
  },
  { timestamps: true }
);

snippetSchema.index({ userId: 1, createdAt: -1 });
snippetSchema.index({ isPublic: 1, createdAt: -1 });
snippetSchema.index({ tags: 1 });

module.exports = mongoose.model('Snippet', snippetSchema);