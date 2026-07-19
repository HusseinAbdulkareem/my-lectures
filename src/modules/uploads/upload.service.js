const path = require("path");

const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnAssignmentIds } = require("../../utils/doctorScope");
const { assignmentInclude, getAssignmentForRequester } = require("../doctors/doctorAssignment.service");
const { getStorageProvider } = require("./providers");
const { serialize } = require("../../utils/serialize");
const { UPLOAD_MANIFEST } = require("../../utils/serializeManifests");
const { ALLOWED_EXTENSIONS, SYSTEM_CATEGORY_VALUES, SYSTEM_CATEGORY_FILE_TYPE } = require("./upload.constants");

const UPLOAD_INCLUDE = { assignment: { include: assignmentInclude } };
const SYSTEM_CATEGORY_SET = new Set(SYSTEM_CATEGORY_VALUES);
const isSystemCategory = (category) => SYSTEM_CATEGORY_SET.has(category);
const SORTABLE_FIELDS = [
  "id", "url", "provider", "key", "category", "originalName", "mimeType", "size",
  "uploadedById", "assignmentId", "createdAt", "updatedAt",
];

// Auto-detects the underlying file type (image/video/document) from the
// extension and validates it's an allowed one — unchanged from before this
// module supported system uploads. Every category, teaching or system,
// still has its extension checked; system categories are just checked
// against SYSTEM_CATEGORY_FILE_TYPE instead of being required to equal it.
const detectFileType = (originalname) => {
  const ext = path.extname(originalname).toLowerCase();

  const fileType = Object.keys(ALLOWED_EXTENSIONS).find((key) => ALLOWED_EXTENSIONS[key].includes(ext));

  if (!fileType) {
    throw ApiError.badRequest(`Unsupported file extension: ${ext}`);
  }

  return fileType;
};

const persistUpload = async ({ file, category, assignment, requester }) => {
  const provider = getStorageProvider();
  const stored = await provider.upload(file, category);

  const upload = await prisma.upload.create({
    data: {
      url: stored.url,
      provider: stored.provider,
      key: stored.key,
      category,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadedById: requester.id,
      assignmentId: assignment ? assignment._id : undefined,
    },
    include: UPLOAD_INCLUDE,
  });

  return serialize(upload, UPLOAD_MANIFEST);
};

// Type 1 — Teaching upload: category is a file type (image/video/document),
// explicit or auto-detected exactly as before. assignmentId is required and
// ownership is enforced by the existing, unmodified
// getAssignmentForRequester (doctors: own assignment only; admin: any).
const uploadTeachingFile = async (file, category, assignmentId, requester) => {
  if (!assignmentId) {
    throw ApiError.badRequest("assignmentId is required for teaching uploads");
  }

  const assignment = await getAssignmentForRequester(assignmentId, requester);

  return persistUpload({ file, category, assignment, requester });
};

// Type 2 — System upload: never tied to a DoctorAssignment. Admin only;
// assignmentId is intentionally never read here even if the client sends
// one — it has no bearing on a system asset.
const uploadSystemFile = async (file, category, detectedFileType, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators may upload system assets");
  }

  const expectedFileType = SYSTEM_CATEGORY_FILE_TYPE[category];

  if (expectedFileType && detectedFileType !== expectedFileType) {
    throw ApiError.badRequest(`"${category}" uploads must be a ${expectedFileType} file`);
  }

  return persistUpload({ file, category, assignment: null, requester });
};

const uploadFile = async (file, { category, assignmentId }, requester) => {
  const detectedFileType = detectFileType(file.originalname);

  if (category && isSystemCategory(category)) {
    return uploadSystemFile(file, category, detectedFileType, requester);
  }

  // No category, or an explicit teaching (file-type) category: teaching
  // upload. Falls back to the auto-detected type exactly like before system
  // uploads existed, so every existing caller is unaffected.
  return uploadTeachingFile(file, category || detectedFileType, assignmentId, requester);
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
    filter.assignmentId = query.assignmentId;
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (filter.assignmentId && !ownAssignmentIds.includes(filter.assignmentId)) {
      filter.assignmentId = { in: [] };
    } else {
      filter.assignmentId = { in: ownAssignmentIds };
    }
  }

  return filter;
};

const listUploads = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);
  const filter = await buildFilter(query, requester);

  const { results, totalResults } = await paginate(prisma.upload, { where: filter, orderBy, skip, take: limit });

  return { results: serialize(results, UPLOAD_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getUploadById = async (id, requester) => {
  const upload = await prisma.upload.findUnique({ where: { id } });

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (!upload.assignmentId || !ownAssignmentIds.includes(upload.assignmentId)) {
      throw ApiError.forbidden("You do not have access to this upload");
    }
  }

  return serialize(upload, UPLOAD_MANIFEST);
};

const deleteUpload = async (id, requester) => {
  const upload = await prisma.upload.findUnique({ where: { id } });

  if (!upload) {
    throw ApiError.notFound("Upload not found");
  }

  if (isDoctor(requester)) {
    const ownAssignmentIds = await getOwnAssignmentIds(await getOwnDoctorId(requester));
    if (!upload.assignmentId || !ownAssignmentIds.includes(upload.assignmentId)) {
      throw ApiError.forbidden("You do not have access to this upload");
    }
  }

  const provider = getStorageProvider();
  await provider.remove(upload.key);

  await prisma.upload.delete({ where: { id } });
};

module.exports = { uploadFile, listUploads, getUploadById, deleteUpload };
