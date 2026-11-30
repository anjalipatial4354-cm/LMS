import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteStudent, getAllStudents } from "../../api/studentApi";
import Table from "../../components/Table";
import ConfirmModal from "../../components/Modal";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    getAllStudents()
      .then((res) => setStudents(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load students"))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(toDelete._id);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = students.filter((s) =>
    `${s.name} ${s.email} ${s.enrollmentNumber}`.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: "Name", render: (s) => s.name },
    { header: "Email", render: (s) => s.email },
    { header: "Enrollment No.", render: (s) => s.enrollmentNumber },
    { header: "Phone", render: (s) => s.phone },
    {
      header: "Actions",
      render: (s) => (
        <div className="flex gap-3">
          <Link to={`/admin/students/${s._id}/edit`} className="text-indigo-600 hover:underline">Edit</Link>
          <button onClick={() => setToDelete(s)} className="text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Students</h2>
        <Link to="/admin/students/new" className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
          + Add Student
        </Link>
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, email or enrollment no."
        className="mb-4 w-full max-w-sm rounded border border-gray-300 px-3 py-2"
      />
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {loading ? <p>Loading...</p> : <Table columns={columns} rows={filtered} emptyText="No students found" />}
      <ConfirmModal
        open={!!toDelete}
        title="Delete student"
        message={`Are you sure you want to delete ${toDelete?.name}?`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
