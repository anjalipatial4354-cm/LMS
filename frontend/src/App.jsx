import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Layout from "./components/Layout";
import PrivateRoute from "./components/PrivateRoute";
import CourseList from "./pages/admin/CourseList";
import CourseForm from "./pages/admin/CourseForm";
import StudentList from "./pages/admin/StudentList";
import StudentForm from "./pages/admin/StudentForm";
import FacultyList from "./pages/admin/FacultyList";
import FacultyForm from "./pages/admin/FacultyForm";

const staff = ["admin", "faculty"];
const guard = (roles, el) => <PrivateRoute roles={roles}>{el}</PrivateRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin/courses" element={guard(staff, <CourseList />)} />
        <Route path="/admin/courses/new" element={guard(staff, <CourseForm />)} />
        <Route path="/admin/courses/:id/edit" element={guard(staff, <CourseForm />)} />
        <Route path="/admin/students" element={guard(staff, <StudentList />)} />
        <Route path="/admin/students/new" element={guard(staff, <StudentForm />)} />
        <Route path="/admin/students/:id/edit" element={guard(staff, <StudentForm />)} />
        <Route path="/admin/faculty" element={guard(["admin"], <FacultyList />)} />
        <Route path="/admin/faculty/new" element={guard(["admin"], <FacultyForm />)} />
        <Route path="/admin/faculty/:id/edit" element={guard(["admin"], <FacultyForm />)} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
