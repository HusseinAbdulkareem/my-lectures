const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const { fileMetadataField } = require("../../utils/fileMetadata");
const auditPlugin = require("../../utils/auditPlugin");

const lectureSchema = new mongoose.Schema({
  title: bilingualField(true),
  description: bilingualField(false),
  stage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Stage",
    required: true,
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  thumbnail: fileMetadataField(),
  video: fileMetadataField(),
  pdf: fileMetadataField(),
  attachments: {
    type: [fileMetadataField()],
    default: [],
  },
  estimatedDuration: {
    type: Number,
  },
  isFree: {
    type: Boolean,
    default: true,
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
});

lectureSchema.plugin(auditPlugin);

module.exports = mongoose.model("Lecture", lectureSchema);
