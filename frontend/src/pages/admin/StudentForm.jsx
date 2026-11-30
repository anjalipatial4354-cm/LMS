import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createStudent, getStudentById, updateStudent } from "../../api/studentApi";
import Input from "../../components/Input";

const EMPTY = {
  name: "", email: "", password: "", phone: "", enrollmentNumber: "",
  dateOfBirth: "", address: "", semester: "", admissionDate: "",
};

export default function StudentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    getStudentById(id)
      .then((res) => {
        const s = res.data.data;
        const next = { ...EMPTY };
        Object.keys(EMPTY).forEach((k) => {
          if (k === "password") return;
          if (k === "dateOfBirth" || k === "admissionDate") next[k] = s[k] ? s[k].slice(0, 10) : "";
          else next[k] = s[k] ?? "";
        });
        setForm(next);
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load student"))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = {};
    Object.entries(form).forEach(([k, v]) => {
      if (v !== "") payload[k] = v;
    });
    try {
      if (isEdit) await updateStudent(id, payload);
      else await createStudent(payload);
      navigate("/admin/students");
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-bold">{isEdit ? "Edit Student" : "Add Student"}</h2>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-xl bg-white p-6 shadow sm:grid-cols-2">
        <Input label="Name *" name="name" value={form.name} onChange={set} required />
        <Input label="Email *" name="email" type="email" value={form.email} onChange={set} required />
        <Input
          label={isEdit ? "New Password (leave blank to keep)" : "Password *"}
          name="password" type="password" minLength={8}
          value={form.password} onChange={set} required={!isEdit}
        />
        <Input label="Phone *" name="phone" value={form.phone} onChange={set} required />
        <Input label="Enrollment Number *" name="enrollmentNumber" value={form.enrollmentNumber} onChange={set} required />
        <Input label="Semester" name="semester" value={form.semester} onChange={set} />
        <Input label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={set} />
        <Input label="Admission Date" name="admissionDate" type="date" value={form.admissionDate} onChange={set} />
        <div className="sm:col-span-2">
          <Input label="Address" name="address" value={form.address} onChange={set} />
        </div>
        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={saving}
            className="rounded bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={() => navigate("/admin/students")}
            className="rounded border px-5 py-2 hover:bg-gray-100">Cancel</button>
        </div>
      </form>
    </div>
  );
}
