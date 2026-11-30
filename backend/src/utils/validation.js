const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
const PASSWORD_MIN_LENGTH = 8;

const STUDENT_FIELDS = [
  "name",
  "email",
  "password",
  "phone",
  "enrollmentNumber",
  "dateOfBirth",
  "gender",
  "address",
  "department",
  "semester",
  "admissionDate",
];
const FACULTY_FIELDS = [
  "name",
  "code",
  "email",
  "password",
  "phone",
  "description",
  "head",
  "location",
];
const COURSE_FIELDS = [
  "courseCode",
  "courseName",
  "credits",
  "semester",
  "department",
  "description",
  "instructor",
  "maxStudents",
  "startDate",
  "endDate",
];
const STUDENT_REQUIRED_FIELDS = [
  "name",
  "email",
  "password",
  "phone",
  "enrollmentNumber",
];
const FACULTY_REQUIRED_FIELDS = ["name", "code", "email", "password", "phone"];
const COURSE_REQUIRED_FIELDS = [
  "courseCode",
  "courseName",
  "credits",
  "semester",
  "department",
];

function validateObjectBody(body, allowedFields, requiredFields = []) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }

  const unexpectedField = Object.keys(body).find(
    (field) => !allowedFields.includes(field),
  );
  if (unexpectedField) {
    return `Unexpected field: ${unexpectedField}`;
  }

  for (const field of requiredFields) {
    if (body[field] === undefined || body[field] === null || body[field] === "") {
      return `${field} is required`;
    }
  }
  return null;
}

function validateStringFields(body, fields, requiredFields = []) {
  for (const field of fields) {
    if (body[field] === undefined) {
      continue;
    }
    if (body[field] === null) {
      if (requiredFields.includes(field) || ["email", "password"].includes(field)) {
        return `${field} is required`;
      }
      continue;
    }
    if (typeof body[field] !== "string") {
      return `${field} must be a string`;
    }
    if (requiredFields.includes(field) && !body[field].trim()) {
      return `${field} is required`;
    }
  }
  return null;
}

function validateDateFields(body, fields) {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || body[field] === "") {
      continue;
    }
    if (typeof body[field] !== "string" || Number.isNaN(Date.parse(body[field]))) {
      return `${field} must be a valid date`;
    }
  }
  return null;
}

function validateUserBody(body, { role, creating, limited = false }) {
  const fields = role === "student" ? STUDENT_FIELDS : FACULTY_FIELDS;
  const requiredFields = role === "student"
    ? STUDENT_REQUIRED_FIELDS
    : FACULTY_REQUIRED_FIELDS;
  const allowedFields = creating && role === "faculty"
    ? [...fields, "role"]
    : fields;
  const bodyError = validateObjectBody(
    body,
    limited ? ["phone", "address"] : allowedFields,
    creating ? requiredFields : [],
  );
  if (bodyError) {
    return bodyError;
  }
  if (!creating && Object.keys(body).length === 0) {
    return "At least one field is required";
  }
  if (creating && body.role !== undefined && body.role !== role) {
    return `role must be ${role}`;
  }

  const stringFields = fields.filter(
    (field) => !["dateOfBirth", "admissionDate"].includes(field),
  );
  const stringError = validateStringFields(body, stringFields, requiredFields);
  if (stringError) {
    return stringError;
  }
  if (body.email !== undefined && !EMAIL_PATTERN.test(body.email.trim())) {
    return "email must be a valid email address";
  }
  if (body.password !== undefined && body.password.length < PASSWORD_MIN_LENGTH) {
    return `password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }

  return role === "student"
    ? validateDateFields(body, ["dateOfBirth", "admissionDate"])
    : null;
}

function validateLoginBody(body) {
  const bodyError = validateObjectBody(body, ["email", "password", "role"], [
    "email",
    "password",
  ]);
  if (bodyError) {
    return bodyError;
  }
  if (
    typeof body.email !== "string" ||
    !EMAIL_PATTERN.test(body.email.trim()) ||
    typeof body.password !== "string" ||
    body.password.length === 0
  ) {
    return "A valid email and password are required";
  }
  if (
    body.role !== undefined &&
    !["admin", "faculty", "student"].includes(body.role)
  ) {
    return "role must be admin, faculty, or student";
  }
  return null;
}

function validateCourseBody(body, { creating }) {
  const bodyError = validateObjectBody(
    body,
    COURSE_FIELDS,
    creating ? COURSE_REQUIRED_FIELDS : [],
  );
  if (bodyError) {
    return bodyError;
  }
  if (!creating && Object.keys(body).length === 0) {
    return "At least one field is required";
  }

  const stringFields = [
    "courseCode",
    "courseName",
    "semester",
    "description",
  ];
  const stringError = validateStringFields(
    body,
    stringFields,
    COURSE_REQUIRED_FIELDS.filter((field) => stringFields.includes(field)),
  );
  if (stringError) {
    return stringError;
  }

  for (const field of ["credits", "maxStudents"]) {
    if (
      body[field] !== undefined &&
      (typeof body[field] !== "number" || !Number.isFinite(body[field]))
    ) {
      return `${field} must be a number`;
    }
  }
  for (const field of ["department", "instructor"]) {
    if (field === "instructor" && body[field] === null) {
      continue;
    }
    if (
      body[field] !== undefined &&
      (typeof body[field] !== "string" || !OBJECT_ID_PATTERN.test(body[field]))
    ) {
      return `${field} must be a valid faculty ID`;
    }
  }
  if (creating && body.department === undefined) {
    return "department is required";
  }
  if (!creating && body.credits === null) {
    return "credits is required";
  }
  return validateDateFields(body, ["startDate", "endDate"]);
}

module.exports = {
  COURSE_FIELDS,
  EMAIL_PATTERN,
  FACULTY_FIELDS,
  OBJECT_ID_PATTERN,
  PASSWORD_MIN_LENGTH,
  STUDENT_FIELDS,
  validateCourseBody,
  validateLoginBody,
  validateObjectBody,
  validateUserBody,
};
