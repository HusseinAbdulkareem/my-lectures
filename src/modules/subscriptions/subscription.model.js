const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const { fileMetadataField } = require("../../utils/fileMetadata");
const auditPlugin = require("../../utils/auditPlugin");

const subscriptionSchema = new mongoose.Schema({
  name: bilingualField(true),
  description: bilingualField(false),
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  currency: {
    type: String,
    required: true,
    default: "USD",
    uppercase: true,
    trim: true,
  },
  durationInDays: {
    type: Number,
    required: true,
    min: 1,
  },
  displayOrder: {
    type: Number,
    default: 0,
  },
  color: {
    type: String,
    trim: true,
  },
  badge: {
    type: String,
    trim: true,
  },
  image: fileMetadataField(),
  features: {
    type: [bilingualField(true)],
    default: [],
  },
  isRecommended: {
    type: Boolean,
    default: false,
  },
});

subscriptionSchema.plugin(auditPlugin);

subscriptionSchema.index({ isDeleted: 1, isVisible: 1, displayOrder: 1 });

module.exports = mongoose.model("Subscription", subscriptionSchema);
