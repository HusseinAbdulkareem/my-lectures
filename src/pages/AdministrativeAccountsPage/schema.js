export const ACCOUNT_ROLES = {
  ADMIN: "admin",
  DOCTOR: "doctor",
};

export const emptyAdministrativeAssignment = { stage: "", subject: "" };

export const administrativeAccountCreateDefaultValues = {
  name: "",
  email: "",
  password: "",
  role: ACCOUNT_ROLES.ADMIN,
  assignments: [],
};

export const administrativeAccountEditDefaultValues = {
  name: "",
  email: "",
  role: ACCOUNT_ROLES.ADMIN,
  assignments: [],
};

export const administrativeAccountValidationRules = {
  name: { required: "الاسم مطلوب" },
  email: {
    required: "البريد الإلكتروني مطلوب",
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "أدخل بريداً إلكترونياً صحيحاً",
    },
  },
  password: {
    required: "كلمة المرور مطلوبة",
    minLength: { value: 8, message: "كلمة المرور يجب ألا تقل عن 8 أحرف" },
  },
  role: { required: "نوع الحساب مطلوب" },
  assignmentStage: { required: "المرحلة مطلوبة" },
  assignmentSubject: { required: "المادة مطلوبة" },
};

const getId = (value) => (typeof value === "string" ? value : value?._id || value?.id || "");

export const getAdministrativeAccountId = (account) => account?.id || account?._id || "";

export const getAdministrativeAccountName = (account) => {
  if (typeof account?.name === "string") return account.name;
  return account?.name?.ar || account?.name?.en || "-";
};

export const getAdministrativeAccountRoleLabel = (role) =>
  role === ACCOUNT_ROLES.ADMIN ? "إدمن" : role === ACCOUNT_ROLES.DOCTOR ? "دكتور" : "-";

export const getAdministrativeAccountEditValues = (account) => ({
  name: getAdministrativeAccountName(account) === "-" ? "" : getAdministrativeAccountName(account),
  email: account?.email || "",
  role: account?.role || ACCOUNT_ROLES.ADMIN,
  assignments:
    account?.role === ACCOUNT_ROLES.DOCTOR && account?.assignments?.length
      ? account.assignments.map((assignment) => ({
          stage: getId(assignment.stage),
          subject: getId(assignment.subject),
        }))
      : [],
});

export const validateAdministrativeAccountAssignments = (role, assignments) => {
  if (role !== ACCOUNT_ROLES.DOCTOR) return true;
  if (!assignments?.length) return "يجب إضافة تكليف دراسي واحد على الأقل";

  if (assignments.some(({ stage, subject }) => !stage || !subject)) {
    return "يجب اختيار المرحلة والمادة لكل تكليف دراسي";
  }

  const keys = assignments.map(({ stage, subject }) => `${stage}:${subject}`);
  if (new Set(keys).size !== keys.length) {
    return "لا يمكن تكرار نفس المرحلة والمادة أكثر من مرة";
  }

  return true;
};

const normalizeAssignments = (assignments = []) =>
  assignments.map(({ stage, subject }) => ({ stage, subject }));

export const getCreateAdministrativeAccountPayload = (values) => {
  const payload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    password: values.password,
    role: values.role,
  };

  if (values.role === ACCOUNT_ROLES.DOCTOR) {
    payload.assignments = normalizeAssignments(values.assignments);
  }

  return payload;
};

export const getUpdateAdministrativeAccountPayload = (values) => {
  const payload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
  };

  if (values.role === ACCOUNT_ROLES.DOCTOR) {
    payload.assignments = normalizeAssignments(values.assignments);
  }

  return payload;
};
