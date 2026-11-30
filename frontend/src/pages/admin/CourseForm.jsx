import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createCourse, getCourseById, updateCourse } from "../../api/courseApi";
import { getAllFaculty } from "../../api/facultyApi";
import Input from "../../components/Input";

const EMPTY = {
  courseCode: "", courseName: "", credits: "", semester: "", department: "",
  description: "", instructor: "", maxStudents: "", startDate: "", endDate: "",
};

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllFaculty()
      .then((res) => setFaculty(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load faculty"));
    if (isEdit) {
      getCourseById(id)
        .then((res) => {
          const c = res.data.data;
          setForm({
            courseCode: c.courseCode ?? "",
            courseName: c.courseName ?? "",
            credits: c.credits ?? "",
            semester: c.semester ?? "",
            department: c.department?._id ?? c.department ?? "",
            description: c.description ?? "",
            instructor: c.instructor?._id ?? c.instructor ?? "",
            maxStudents: c.maxStudents ?? "",
            startDate: c.startDate ? c.startDate.slice(0, 10) : "",
            endDate: c.endDate ? c.endDate.slice(0, 10) : "",
          });
        })
        .catch((err) => setError(err.response?.data?.message || "Failed to load course"))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = {
      courseCode: form.courseCode,
      courseName: form.courseName,
      credits: Number(form.credits),
      semester: form.semester,
      department: form.department,
    };
    if (form.description) payload.description = form.description;
    if (form.instructor) payload.instructor = form.instructor;
    else if (isEdit) payload.instructor = null;
    if (form.maxStudents !== "") payload.maxStudents = Number(form.maxStudents);
    if (form.startDate) payload.startDate = form.startDate;
    if (form.endDate) payload.endDate = form.endDate;

    try {
      if (isEdit) await updateCourse(id, payload);
      else await createCourse(payload);
      navigate("/admin/courses");
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-bold">{isEdit ? "Edit Course" : "Add Course"}</h2>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-xl bg-white p-6 shadow sm:grid-cols-2">
        <Input label="Course Code *" name="courseCode" value={form.courseCode} onChange={set} required />
        <Input label="Course Name *" name="courseName" value={form.courseName} onChange={set} required />
        <Input label="Credits *" name="credits" type="number" min="0" value={form.credits} onChange={set} required />
        <Input label="Semester *" name="semester" value={form.semester} onChange={set} required />
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Department (Faculty) *</span>
          <select name="department" value={form.department} onChange={set} required
            className="w-full rounded border border-gray-300 px-3 py-2">
            <option value="">Select faculty</option>
            {faculty.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.code})</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Instructor</span>
          <select name="instructor" value={form.instructor} onChange={set}
            className="w-full rounded border border-gray-300 px-3 py-2">
            <option value="">None</option>
            {faculty.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.code})</option>)}
          </select>
        </label>
        <Input label="Max Students" name="maxStudents" type="number" min="0" value={form.maxStudents} onChange={set} />
        <Input label="Description" name="description" value={form.description} onChange={set} />
        <Input label="Start Date" name="startDate" type="date" value={form.startDate} onChange={set} />
        <Input label="End Date" name="endDate" type="date" value={form.endDate} onChange={set} />
        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={saving}
            className="rounded bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={() => navigate("/admin/courses")}
            className="rounded border px-5 py-2 hover:bg-gray-100">Cancel</button>
        </div>
      </form>
    </div>
  );
}
