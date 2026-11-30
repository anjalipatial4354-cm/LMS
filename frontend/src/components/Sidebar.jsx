import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = {
  admin: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/admin/faculty", label: "Faculty" },
    { to: "/admin/students", label: "Students" },
    { to: "/admin/courses", label: "Courses" },
    { to: "/profile", label: "Profile" },
  ],
  faculty: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/faculty/courses", label: "My Courses" },
    { to: "/admin/students", label: "Students" },
    { to: "/admin/courses", label: "All Courses" },
    { to: "/profile", label: "Profile" },
  ],
  student: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/student/courses", label: "My Courses" },
    { to: "/profile", label: "Profile" },
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  const links = LINKS[user?.role] || [];

  return (
    <aside className="w-56 shrink-0 border-r bg-white p-4">
      <nav className="flex flex-col gap-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `rounded px-3 py-2 text-sm font-medium ${
                isActive ? "bg-indigo-100 text-indigo-700" : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
