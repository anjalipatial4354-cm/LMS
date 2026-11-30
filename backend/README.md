# LMS Backend

The backend follows the 12-page `LMS Frontend Guide (React + Tailwind)` API reference and role matrix. It uses Express, Mongoose, JWT, and bcryptjs.

## Setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, and `PORT`.
2. Install dependencies with `npm install`.
3. Configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run `npm run seed:admin` to create the first admin.
4. Start the API with `npm run dev` or `npm start`.
5. Run checks with `npm test`.

Protected requests use `Authorization: Bearer <token>`. Login accepts `{ "email", "password", "role?" }`; when provided, role must match the account. JWT expiration is configurable through `JWT_EXPIRES_IN` and defaults to one hour. Logout is client-side token removal as described by the guide. Passwords are bcrypt-hashed, excluded from responses, and never accepted as a role-change mechanism.

## Data models

- `User` is the shared authentication collection and Admin model. `Student` and `Faculty` are Mongoose discriminators in that collection, so each has a distinct model/schema while retaining a common login identity.
- Student fields: required `name`, `email`, `password`, `phone`, `enrollmentNumber`; optional `dateOfBirth`, `gender`, `address`, `department`, `semester`, `admissionDate`.
- Faculty fields: required `name`, `code`, `email`, `password`, `phone`; optional `description`, `head`, `location`.
- Course fields: required `courseCode`, `courseName`, `credits`, `semester`, and `department`; optional `description`, `instructor`, `maxStudents`, `startDate`, and `endDate`. Per the guide, `department` and optional `instructor` reference Faculty records.

The guide does not specify how students become enrolled or unenrolled. No enrollment model, mutation endpoint, capacity rule, or enrollment behavior is implemented. Student-specific enrolled-course visibility and `enrolledStudents` course details remain pending clarification.

## API

Responses use `{ "success": boolean, "message": string, "data": object | array | null }`.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| POST | `/api/auth/logout` | Logged in; retained compatibility endpoint |
| GET | `/api/auth/health` | Public |
| POST | `/api/students` | Admin, Faculty |
| GET | `/api/students` | Admin, Faculty |
| GET, PUT | `/api/students/:id` | Admin, Faculty; Student self |
| DELETE | `/api/students/:id` | Admin, Faculty |
| POST | `/api/faculty` | Admin, Faculty |
| GET | `/api/faculty` | Admin, Faculty |
| GET | `/api/faculty/:id` | Admin |
| PUT | `/api/faculty/:id` | Admin, Faculty |
| DELETE | `/api/faculty/:id` | Admin |
| GET | `/api/courses`, `/api/courses/:id` | Any logged-in user |
| POST | `/api/courses` | Admin, Faculty |
| PUT | `/api/courses/:id` | Admin, Faculty |
| DELETE | `/api/courses/:id` | Admin |

The previous `PATCH` update methods remain available as compatibility aliases; the documented update method is `PUT`. Student self-updates are limited to `phone` and `address`. Student profile reads and edits are restricted to the student's own record; Admin and Faculty can manage student records according to the matrix. Faculty reads of an individual faculty record are Admin-only, while Admin and Faculty can create, list, and update faculty records.

Input bodies reject unknown fields and validate required fields, types, dates, email addresses, course Faculty references, and IDs. No course capacity, enrollment, or date-order rule is inferred beyond the guide.
