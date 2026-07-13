const path = require("path");

const Upload = require("./upload.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnAssignmentIds } = require("../../utils/doctorScope");
const { getAssignmentForRequester } = require("../doctors/doctorAssignment.service");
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

const uploadFile = async (file, assignmentId, requester) => {
  const assignment = await getAssignmentForRequester(assignmentId, requester);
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
    uploadedBy: requester.id,
    assignment: assignment._id,
  });
};

const buildFilter = async (query, requester) => {
  const filter = {};

  if (query.category !== undefined) {
    filter.category = query.category;
  }

  if (query.provider !== undefined) {
    filter.provider = query.provider;
  }

  if (query.assignmentId !== undefined) {
    filter.assignment = query.assignmentId;
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (filter.assignment && !ownAssignmentIds.some((id) => String(id) === String(filter.assignment))) {
      filter.assignment = { $in: [] };
    } else {
      filter.assignment = { $in: ownAssignmentIds };
    }
  }

  return filter;
};

const listUploads = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort);
  const filter = await buildFilter(query, requester);

  const { results, totalResults } = await paginate(Upload, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getUploadById = async (id, requester) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (!upload.assignment || !ownAssignmentIds.some((id) => String(id) === String(upload.assignment))) {
      throw ApiError.forbidden("You do not have access to this upload");
    }
  }

  return upload;
};

const deleteUpload = async (id, requester) => {
  const upload = await Upload.findById(id);

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (!upload.assignment || !ownAssignmentIds.some((assignmentId) => String(assignmentId) === String(upload.assignment))) {
      throw ApiError.forbidden("You do not have access to this upload");
    }
  }

  const provider = getStorageProvider();
  await provider.remove(upload.key);

  await upload.deleteOne();
};

module.exports = { uploadFile, listUploads, getUploadById, deleteUpload };
