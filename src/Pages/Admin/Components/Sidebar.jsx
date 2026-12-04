import { NavLink } from "react-router-dom";

import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const linkClass = ({ isActive }) =>
  `flex items-center space-x-2 px-4 py-2 rounded ${
    isActive ? "bg-blue-700" : "hover:bg-blue-700"
  }`;

const Sidebar = () => {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  return (
    <aside className="bg-blue-800 text-white min-h-screen transition-all duration-300 w-20 lg:w-64">
      <div className="p-4 border-b border-blue-700">
        <span className="text-2xl font-bold hidden lg:block">{user?.name}</span>
      </div>
      <nav className="p-4 space-y-2">
        {permission.includes("dashboard.page") && (
          <NavLink to="/admin/dashboard" className={linkClass}>
            <span>🏠</span>
            <span className="menu-text hidden lg:inline">Dashboard</span>
          </NavLink>
        )}

        {permission.includes("mahasiswa.page") && (
          <NavLink to="/admin/mahasiswa" className={linkClass}>
            <span>🎓</span>
            <span className="menu-text hidden lg:inline">Mahasiswa</span>
          </NavLink>
        )}

        {permission.includes("dosen.page") && (
          <NavLink to="/admin/dosen" className={linkClass}>
            <span>👨‍🏫</span>
            <span className="menu-text hidden lg:inline">Dosen</span>
          </NavLink>
        )}

        {permission.includes("matakuliah.page") && (
          <NavLink to="/admin/matakuliah" className={linkClass}>
            <span>📚</span>
            <span className="menu-text hidden lg:inline">Mata Kuliah</span>
          </NavLink>
        )}

        {permission.includes("kelas.page") && (
          <NavLink to="/admin/kelas" className={linkClass}>
            <span>🏫</span>
            <span className="menu-text hidden lg:inline">Kelas</span>
          </NavLink>
        )}

        {permission.includes("rencana-studi.page") && (
          <NavLink to="/admin/rencana-studi" className={linkClass}>
            <span>📝</span>
            <span className="menu-text hidden lg:inline">Rencana Studi</span>
          </NavLink>
        )}

        {permission.includes("user.page") && (
          <NavLink to="/admin/users" className={linkClass}>
            <span>🔐</span>
            <span className="menu-text hidden lg:inline">Manajemen User</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;