const path = require("path");

const Upload = require("./upload.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor } = require("../../utils/doctorScope");
const { getStorageProvider } = require("./providers");
const { ALLOWED_EXTENSIONS } = require("./upload.constants");

const detectCategory = (originalname) => {
  const ext = path.extname(originalname).toLowerCase();

  const category = Object.keys(ALLOWED_EXTENSIONS).find((key) =>
    ALLOWED_EXTENSIONS[key].includes(ext)
  );

  if (!category) {
    throw ApiError.badRequest(`Unsupported file extension: ${ext}`);
  }

  return category;
};

const uploadFile = async (file, userId) => {
  const category = detectCategory(file.originalname);
  const provider = getStorageProvider();

  const stored = await provider.upload(file, category);

  return Upload.create({
    url: stored.url,
    provider: stored.provider,
    key: stored.key,
    category,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    uploadedBy: userId,
  });
};

// Upload has no lecture/doctor relation in its schema — `uploadedBy` (the
// User who performed the upload) is the only ownership signal available, so
// it is used as the practical proxy for "this doctor's uploads".
const buildFilter = (query, requester) => {
  const filter = {};

  if (query.category !== undefined) {
    filter.category = query.category;
  }

  if (query.provider !== undefined) {
    filter.provider = query.provider;
  }

  if (isDoctor(requester)) {
    filter.uploadedBy = requester.id;
  }

  return filter;
};

const listUploads = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query, requester);

  const { results, totalResults } = await paginate(Upload, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getUploadById = async (id, requester) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester) && (!upload.uploadedBy || upload.uploadedBy.toString() !== requester.id)) {
    throw ApiError.forbidden("You do not have access to this upload");
  }

  return upload;
};

const deleteUpload = async (id, requester) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester) && (!upload.uploadedBy || upload.uploadedBy.toString() !== requester.id)) {
    throw ApiError.forbidden("You do not have access to this upload");
  }

  const provider = getStorageProvider();
  await provider.remove(upload.key);

  await upload.deleteOne();
};

module.exports = { uploadFile, listUploads, getUploadById, deleteUpload };
