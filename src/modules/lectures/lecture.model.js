const mongoose = require("mongoose");

const { bilingualField } = require("../../utils/bilingualField");
const { fileMetadataField } = require("../../utils/fileMetadata");
const auditPlugin = require("../../utils/auditPlugin");

const lectureSchema = new mongoose.Schema({
  title: bilingualField(true),
  description: bilingualField(false),
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DoctorAssignment",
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
lectureSchema.index({ assignment: 1 });

module.exports = mongoose.model("Lecture", lectureSchema);
