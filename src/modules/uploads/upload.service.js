const path = require("path");

const Upload = require("./upload.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");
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

const buildFilter = (query) => {
  const filter = {};

  if (query.category !== undefined) {
    filter.category = query.category;
  }

  if (query.provider !== undefined) {
    filter.provider = query.provider;
  }

  return filter;
};

const listUploads = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = buildFilter(query);

  const { results, totalResults } = await paginate(Upload, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getUploadById = async (id) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  return upload;
};

const deleteUpload = async (id) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  const provider = getStorageProvider();
  await provider.remove(upload.key);

  await upload.deleteOne();
};

module.exports = { uploadFile, listUploads, getUploadById, deleteUpload };
