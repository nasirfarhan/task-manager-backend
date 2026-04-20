const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    normalizedName: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

categorySchema.index({ userId: 1, normalizedName: 1 }, { unique: true });

categorySchema.pre('validate', function onValidate(next) {
  if (typeof this.name === 'string') {
    this.name = this.name.trim();
    this.normalizedName = this.name.toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Category', categorySchema);
