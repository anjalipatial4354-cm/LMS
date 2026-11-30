import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getAllCourses } from "../api/courseApi";
import { getAllStudents } from "../api/studentApi";
import { getAllFaculty } from "../api/facultyApi";

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-indigo-600">{value}</p>
    </div>
  );
}

function CourseList({ title, courses }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <h3 className="mb-3 text-lg font-semibold">{title}</h3>
      {courses.length === 0 ? (
        <p className="text-gray-500">No courses found</p>
      ) : (
        <ul className="divide-y">
          {courses.map((c) => (
            <li key={c._id} className="py-2">
              <span className="font-medium">{c.courseCode}</span> - {c.courseName}
              <span className="ml-2 text-sm text-gray-500">({c.credits} credits)</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        if (user.role === "admin") {
          const [s, f, c] = await Promise.all([getAllStudents(), getAllFaculty(), getAllCourses()]);
          setStats({ students: s.data.data.length, faculty: f.data.data.length, courses: c.data.data.length });
        } else {
          const res = await getAllCourses();
          const all = res.data.data;
          if (user.role === "faculty") {
            setCourses(all.filter((c) => c.instructor?._id === user._id));
          } else {
            setCourses(
              all.filter((c) => c.enrolledStudents?.some((s) => (s._id || s) === user._id))
            );
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Welcome, {user.name}</h2>
      <p className="mb-6 capitalize text-gray-500">{user.role} dashboard</p>
      {user.role === "admin" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Students" value={stats.students} />
          <StatCard label="Total Faculty" value={stats.faculty} />
          <StatCard label="Total Courses" value={stats.courses} />
        </div>
      )}
      {user.role === "faculty" && <CourseList title="Courses I teach" courses={courses} />}
      {user.role === "student" && <CourseList title="My enrolled courses" courses={courses} />}
    </div>
  );
}
