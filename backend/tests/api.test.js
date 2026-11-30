const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { after, before, test } = require("node:test");

process.env.JWT_SECRET = "test-only-jwt-secret";

const app = require("../src/app");
const User = require("../src/models/User");
const Student = require("../src/models/Student");
const Faculty = require("../src/models/Faculty");
const Course = require("../src/models/Course");
const {
  COURSE_FIELDS,
  FACULTY_FIELDS,
  STUDENT_FIELDS,
  validateCourseBody,
  validateUserBody,
} = require("../src/utils/validation");

const ids = {
  admin: "64b000000000000000000001",
  faculty: "64b000000000000000000002",
  student: "64b000000000000000000003",
  otherStudent: "64b000000000000000000004",
  course: "64b000000000000000000005",
};
const accounts = new Map();
const students = new Map();
const faculty = new Map();
const courses = new Map();
const restorers = [];
let nextId = 16;
let server;
let baseUrl;

class FakeQuery {
  constructor(value) {
    this.value = value;
  }

  select() {
    return this;
  }

  populate() {
    return this;
  }

  sort() {
    return this;
  }

  then(resolve, reject) {
    return Promise.resolve(this.value).then(resolve, reject);
  }
}

function makeRecord(data, collection, isAccount = false) {
  const record = { ...data };
  Object.defineProperty(record, "id", {
    get() {
      return String(this._id);
    },
  });
  record.toJSON = function toJSON() {
    const result = { ...this };
    delete result.password;
    delete result.toJSON;
    delete result.save;
    return JSON.parse(JSON.stringify(result));
  };
  record.save = async function save() {
    collection.set(String(this._id), this);
    if (isAccount) {
      accounts.set(String(this._id), this);
    }
    return this;
  };
  collection.set(String(record._id), record);
  if (isAccount) {
    accounts.set(String(record._id), record);
  }
  return record;
}

function patch(target, key, value) {
  const original = target[key];
  restorers.push(() => {
    target[key] = original;
  });
  target[key] = value;
}

function nextObjectId() {
  const id = `64b0000000000000000000${String(nextId).padStart(2, "0")}`;
  nextId += 1;
  return id;
}

function tokenFor(role) {
  return jwt.sign({ sub: ids[role] }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

async function request(method, path, { role, body, token } = {}) {
  const headers = {};
  const authToken = token || (role ? tokenFor(role) : null);
  if (authToken) {
    headers.authorization = `Bearer ${authToken}`;
  }
  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  const password = await bcrypt.hash("validPassword123", 4);
  makeRecord({
    _id: ids.admin,
    name: "Admin",
    email: "admin@example.com",
    password,
    role: "admin",
  }, accounts, true);
  makeRecord({
    _id: ids.faculty,
    name: "Faculty",
    email: "faculty@example.com",
    password,
    role: "faculty",
    code: "F001",
    phone: "555-0101",
  }, faculty, true);
  makeRecord({
    _id: ids.student,
    name: "Student",
    email: "student@example.com",
    password,
    role: "student",
    phone: "555-0102",
    enrollmentNumber: "S001",
  }, students, true);
  makeRecord({
    _id: ids.otherStudent,
    name: "Other Student",
    email: "other@example.com",
    password,
    role: "student",
    phone: "555-0103",
    enrollmentNumber: "S002",
  }, students, true);
  makeRecord({
    _id: ids.course,
    courseCode: "CS101",
    courseName: "Computer Science",
    credits: 3,
    semester: "Fall",
    department: ids.faculty,
    instructor: ids.faculty,
  }, courses);

  patch(User, "findById", async (id) => accounts.get(String(id)) || null);
  patch(User, "findOne", (query) => new FakeQuery(
    [...accounts.values()].find((account) => account.email === query.email) || null,
  ));

  patch(Student, "create", async (data) => {
    const id = nextObjectId();
    const record = makeRecord({ ...data, _id: id, role: "student" }, students, true);
    return record;
  });
  patch(Student, "find", () => new FakeQuery([...students.values()]));
  patch(Student, "findById", (id) => new FakeQuery(students.get(String(id)) || null));
  patch(Student, "findByIdAndDelete", (id) => {
    const record = students.get(String(id)) || null;
    students.delete(String(id));
    if (record) {
      accounts.delete(String(id));
    }
    return new FakeQuery(record);
  });

  patch(Faculty, "create", async (data) => {
    const id = nextObjectId();
    return makeRecord({ ...data, _id: id, role: "faculty" }, faculty, true);
  });
  patch(Faculty, "find", () => new FakeQuery([...faculty.values()]));
  patch(Faculty, "findById", (id) => new FakeQuery(faculty.get(String(id)) || null));
  patch(Faculty, "findByIdAndDelete", (id) => {
    const record = faculty.get(String(id)) || null;
    faculty.delete(String(id));
    if (record) {
      accounts.delete(String(id));
    }
    return new FakeQuery(record);
  });
  patch(Faculty, "exists", async ({ _id }) => (
    faculty.has(String(_id)) ? { _id } : null
  ));

  patch(Course, "create", async (data) => {
    const id = nextObjectId();
    return makeRecord({ ...data, _id: id }, courses);
  });
  patch(Course, "find", () => new FakeQuery([...courses.values()]));
  patch(Course, "findById", (id) => new FakeQuery(courses.get(String(id)) || null));
  patch(Course, "findByIdAndDelete", (id) => {
    const record = courses.get(String(id)) || null;
    courses.delete(String(id));
    return new FakeQuery(record);
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  for (const restore of restorers.reverse()) {
    restore();
  }
});

test("model schemas contain the guide's exact fields and hide passwords", () => {
  for (const field of STUDENT_FIELDS) {
    assert.ok(Student.schema.path(field), `missing Student.${field}`);
  }
  for (const field of FACULTY_FIELDS) {
    assert.ok(Faculty.schema.path(field), `missing Faculty.${field}`);
  }
  for (const field of COURSE_FIELDS) {
    assert.ok(Course.schema.path(field), `missing Course.${field}`);
  }
  assert.equal(User.schema.path("password").options.select, false);
  assert.equal(Course.schema.path("department").options.ref, "Faculty");
  assert.equal(Course.schema.path("instructor").options.ref, "Faculty");
  assert.equal(
    new Student({ password: "password123" }).toJSON().password,
    undefined,
  );
});

test("health and authentication endpoints use the documented response shape", async () => {
  const health = await request("GET", "/api/auth/health");
  assert.equal(health.status, 200);
  assert.deepEqual(Object.keys(health.body), ["success", "message", "data"]);

  const login = await request("POST", "/api/auth/login", {
    body: { email: "admin@example.com", password: "validPassword123", role: "admin" },
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.success, true);
  assert.ok(login.body.data.token);
  assert.equal(login.body.data.user.password, undefined);

  const me = await request("GET", "/api/auth/me", { token: login.body.data.token });
  assert.equal(me.status, 200);
  assert.equal(me.body.data.role, "admin");
  assert.equal(me.body.data.password, undefined);

  const logout = await request("POST", "/api/auth/logout", { token: login.body.data.token });
  assert.equal(logout.status, 200);
  assert.equal(logout.body.success, true);
});

test("student endpoints enforce staff and self permissions and limited self-edit", async () => {
  const creation = await request("POST", "/api/students", {
    role: "faculty",
    body: {
      name: "New Student",
      email: "newstudent@example.com",
      password: "validPassword123",
      phone: "555-0110",
      enrollmentNumber: "S010",
      dateOfBirth: "2005-04-20",
      gender: "unspecified",
      address: "Address",
      department: "Computer Science",
      semester: "1",
      admissionDate: "2026-09-01",
    },
  });
  assert.equal(creation.status, 201);
  assert.equal(creation.body.data.password, undefined);
  const createdId = creation.body.data._id;

  const list = await request("GET", "/api/students", { role: "faculty" });
  assert.equal(list.status, 200);
  assert.ok(list.body.data.some((student) => student._id === createdId));

  const own = await request("GET", `/api/students/${ids.student}`, { role: "student" });
  assert.equal(own.status, 200);
  const other = await request("GET", `/api/students/${ids.otherStudent}`, { role: "student" });
  assert.equal(other.status, 403);
  const deniedList = await request("GET", "/api/students", { role: "student" });
  assert.equal(deniedList.status, 403);

  const update = await request("PUT", `/api/students/${ids.student}`, {
    role: "student",
    body: { phone: "555-0199", address: "Updated" },
  });
  assert.equal(update.status, 200);
  assert.equal(update.body.data.phone, "555-0199");
  const limitedUpdate = await request("PUT", `/api/students/${ids.student}`, {
    role: "student",
    body: { name: "Not allowed" },
  });
  assert.equal(limitedUpdate.status, 400);

  const deletion = await request("DELETE", `/api/students/${createdId}`, { role: "faculty" });
  assert.equal(deletion.status, 200);
  assert.equal(deletion.body.data, null);
});

test("faculty endpoints enforce the documented role matrix", async () => {
  const creation = await request("POST", "/api/faculty", {
    role: "faculty",
    body: {
      name: "New Faculty",
      code: "F010",
      email: "newfaculty@example.com",
      password: "validPassword123",
      phone: "555-0210",
      description: "Faculty profile",
      head: "Department Head",
      location: "Building A",
      role: "faculty",
    },
  });
  assert.equal(creation.status, 201);
  assert.equal(creation.body.data.password, undefined);
  const createdId = creation.body.data._id;

  const list = await request("GET", "/api/faculty", { role: "faculty" });
  assert.equal(list.status, 200);
  const ownRead = await request("GET", `/api/faculty/${ids.faculty}`, { role: "faculty" });
  assert.equal(ownRead.status, 403);
  const adminRead = await request("GET", `/api/faculty/${ids.faculty}`, { role: "admin" });
  assert.equal(adminRead.status, 200);

  const update = await request("PUT", `/api/faculty/${createdId}`, {
    role: "faculty",
    body: { location: "Building B" },
  });
  assert.equal(update.status, 200);
  assert.equal(update.body.data.location, "Building B");

  const facultyDelete = await request("DELETE", `/api/faculty/${createdId}`, { role: "faculty" });
  assert.equal(facultyDelete.status, 403);
  const adminDelete = await request("DELETE", `/api/faculty/${createdId}`, { role: "admin" });
  assert.equal(adminDelete.status, 200);
});

test("course endpoints are available by role and restrict writes as documented", async () => {
  const list = await request("GET", "/api/courses", { role: "student" });
  assert.equal(list.status, 200);
  const detail = await request("GET", `/api/courses/${ids.course}`, { role: "faculty" });
  assert.equal(detail.status, 200);

  const creation = await request("POST", "/api/courses", {
    role: "faculty",
    body: {
      courseCode: "CS201",
      courseName: "Data Structures",
      credits: 4,
      semester: "Fall",
      department: ids.faculty,
      description: "Course description",
      instructor: ids.faculty,
      maxStudents: 30,
      startDate: "2026-09-01",
      endDate: "2026-12-20",
    },
  });
  assert.equal(creation.status, 201);
  const createdId = creation.body.data._id;

  const update = await request("PUT", `/api/courses/${createdId}`, {
    role: "faculty",
    body: { courseName: "Advanced Data Structures" },
  });
  assert.equal(update.status, 200);
  assert.equal(update.body.data.courseName, "Advanced Data Structures");

  const deniedDelete = await request("DELETE", `/api/courses/${createdId}`, { role: "faculty" });
  assert.equal(deniedDelete.status, 403);
  const studentDelete = await request("DELETE", `/api/courses/${createdId}`, { role: "student" });
  assert.equal(studentDelete.status, 403);
  const deleteCourse = await request("DELETE", `/api/courses/${createdId}`, { role: "admin" });
  assert.equal(deleteCourse.status, 200);
});

test("validation rejects incomplete models and enrollment remains unimplemented", async () => {
  assert.match(validateUserBody({
    name: "Student",
    email: "student@example.com",
    password: "password123",
    phone: "555",
  }, { role: "student", creating: true }), /enrollmentNumber is required/);

  assert.match(validateCourseBody({
    courseCode: "CS301",
    courseName: "Algorithms",
    credits: 3,
    semester: "Spring",
  }, { creating: true }), /department is required/);

  const enrollmentRoutes = await request("POST", "/api/enrollments", {
    role: "student",
    body: { courseId: ids.course },
  });
  assert.equal(enrollmentRoutes.status, 404);
});

test("protected routes reject unauthenticated access and malformed login data", async () => {
  const privateRoute = await request("GET", "/api/courses");
  assert.equal(privateRoute.status, 401);
  const malformedLogin = await request("POST", "/api/auth/login", {
    body: { email: "not-an-email" },
  });
  assert.equal(malformedLogin.status, 400);
});
