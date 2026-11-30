import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between bg-indigo-600 px-6 py-3 text-white">
      <h1 className="text-lg font-bold">LMS</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm">
          {user?.name}{" "}
          <span className="ml-1 rounded bg-white/20 px-2 py-0.5 text-xs capitalize">{user?.role}</span>
        </span>
        <button onClick={handleLogout} className="rounded bg-white px-3 py-1 text-sm font-medium text-indigo-600 hover:bg-gray-100">
          Logout
        </button>
      </div>
    </header>
  );
}
