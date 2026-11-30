import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteFaculty, getAllFaculty } from "../../api/facultyApi";
import Table from "../../components/Table";
import ConfirmModal from "../../components/Modal";

export default function FacultyList() {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    getAllFaculty()
      .then((res) => setFaculty(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load faculty"))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteFaculty(toDelete._id);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = faculty.filter((f) =>
    `${f.name} ${f.email} ${f.code}`.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: "Name", render: (f) => f.name },
    { header: "Code", render: (f) => f.code },
    { header: "Email", render: (f) => f.email },
    { header: "Phone", render: (f) => f.phone },
    {
      header: "Actions",
      render: (f) => (
        <div className="flex gap-3">
          <Link to={`/admin/faculty/${f._id}/edit`} className="text-indigo-600 hover:underline">Edit</Link>
          <button onClick={() => setToDelete(f)} className="text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Faculty</h2>
        <Link to="/admin/faculty/new" className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
          + Add Faculty
        </Link>
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, email or code"
        className="mb-4 w-full max-w-sm rounded border border-gray-300 px-3 py-2"
      />
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {loading ? <p>Loading...</p> : <Table columns={columns} rows={filtered} emptyText="No faculty found" />}
      <ConfirmModal
        open={!!toDelete}
        title="Delete faculty"
        message={`Are you sure you want to delete ${toDelete?.name}?`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
