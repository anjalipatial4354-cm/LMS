import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteCourse, getAllCourses } from "../../api/courseApi";
import { useAuth } from "../../context/AuthContext";
import Table from "../../components/Table";
import ConfirmModal from "../../components/Modal";

export default function CourseList() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    getAllCourses()
      .then((res) => setCourses(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load courses"))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCourse(toDelete._id);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = courses.filter((c) =>
    `${c.courseCode} ${c.courseName}`.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: "Code", render: (c) => c.courseCode },
    { header: "Name", render: (c) => c.courseName },
    { header: "Credits", render: (c) => c.credits },
    { header: "Semester", render: (c) => c.semester },
    { header: "Department", render: (c) => c.department?.name || "-" },
    { header: "Instructor", render: (c) => c.instructor?.name || "-" },
    {
      header: "Actions",
      render: (c) => (
        <div className="flex gap-3">
          <Link to={`/admin/courses/${c._id}/edit`} className="text-indigo-600 hover:underline">Edit</Link>
          {user.role === "admin" && (
            <button onClick={() => setToDelete(c)} className="text-red-600 hover:underline">Delete</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Courses</h2>
        <Link to="/admin/courses/new" className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
          + Add Course
        </Link>
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by code or name"
        className="mb-4 w-full max-w-sm rounded border border-gray-300 px-3 py-2"
      />
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {loading ? <p>Loading...</p> : <Table columns={columns} rows={filtered} emptyText="No courses found" />}
      <ConfirmModal
        open={!!toDelete}
        title="Delete course"
        message={`Are you sure you want to delete ${toDelete?.courseName}?`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
