const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const { fileMetadataField } = require("../../utils/fileMetadata");
const auditPlugin = require("../../utils/auditPlugin");
const { NOTIFICATION_TYPES, TARGET_AUDIENCE_TYPES } = require("./notification.constants");

const targetAudienceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(TARGET_AUDIENCE_TYPES),
      required: true,
      default: TARGET_AUDIENCE_TYPES.ALL,
    },
    stage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stage",
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
    },
    users: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
  },
  { _id: false }
);

const notificationSchema = new mongoose.Schema({
  title: bilingualField(true),
  body: bilingualField(true),
  image: fileMetadataField(),
  type: {
    type: String,
    enum: Object.values(NOTIFICATION_TYPES),
    required: true,
    default: NOTIFICATION_TYPES.GENERAL,
  },
  targetAudience: {
    type: targetAudienceSchema,
    required: true,
    default: () => ({ type: TARGET_AUDIENCE_TYPES.ALL }),
  },
  publishImmediately: {
    type: Boolean,
    default: true,
  },
  scheduledPublishDate: {
    type: Date,
  },
  expirationDate: {
    type: Date,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
});

notificationSchema.plugin(auditPlugin);

notificationSchema.index({ isDeleted: 1, isPublished: 1, isVisible: 1 });
notificationSchema.index({ "targetAudience.type": 1 });
notificationSchema.index({ scheduledPublishDate: 1 });
notificationSchema.index({ expirationDate: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
