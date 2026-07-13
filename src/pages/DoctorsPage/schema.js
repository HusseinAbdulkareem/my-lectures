export const emptyDoctorAssignment = { stage: "", subject: "" };

export const doctorCreateDefaultValues = {
  name: "",
  email: "",
  password: "",
  assignments: [{ ...emptyDoctorAssignment }],
};

export const doctorEditDefaultValues = {
  name: "",
  email: "",
  assignments: [{ ...emptyDoctorAssignment }],
};

export const doctorValidationRules = {
  name: { required: "اسم المدرس مطلوب" },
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
  assignmentStage: { required: "المرحلة مطلوبة" },
  assignmentSubject: { required: "المادة مطلوبة" },
};

const getId = (value) => (typeof value === "string" ? value : value?._id || "");

export const getDoctorDisplayName = (doctor) => {
  if (typeof doctor?.name === "string") return doctor.name;
  return doctor?.name?.ar || doctor?.name?.en || doctor?.user?.name || "-";
};

export const getDoctorEmail = (doctor) => doctor?.user?.email || doctor?.email || "";

export const getDoctorEditValues = (doctor) => ({
  name: getDoctorDisplayName(doctor) === "-" ? "" : getDoctorDisplayName(doctor),
  email: getDoctorEmail(doctor),
  assignments: doctor?.assignments?.length
    ? doctor.assignments.map((assignment) => ({
        stage: getId(assignment.stage),
        subject: getId(assignment.subject),
      }))
    : [{ ...emptyDoctorAssignment }],
});

export const validateDoctorAssignments = (assignments) => {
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

const normalizeAssignments = (assignments) =>
  assignments.map(({ stage, subject }) => ({ stage, subject }));

export const getCreateDoctorPayload = (values) => ({
  name: values.name.trim(),
  email: values.email.trim().toLowerCase(),
  password: values.password,
  assignments: normalizeAssignments(values.assignments),
});

export const getUpdateDoctorPayload = (values) => ({
  name: values.name.trim(),
  email: values.email.trim().toLowerCase(),
  assignments: normalizeAssignments(values.assignments),
});
