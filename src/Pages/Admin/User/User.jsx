import { useMemo, useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import UserModal from "./UserModal";
import { useUsers, useUpdateUser } from "@/Utils/Hooks/useUser";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const User = () => {
  const { user: currentUser, setUser: setCurrentUser } = useAuthStateContext();
  const { data: users = [], isLoading } = useUsers();
  const { mutate: updateUser } = useUpdateUser();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(null);
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.name?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const pagination = usePagination(filteredUsers, 5);

  const openEditModal = (targetUser) => {
    setForm({
      ...targetUser,
      permission: targetUser.permission || [],
    });
    setIsModalOpen(true);
  };

  const handleRoleChange = (e) => {
    setForm((prev) => ({ ...prev, role: e.target.value }));
  };

  const handlePermissionToggle = (perm) => {
    setForm((prev) => {
      const exists = prev.permission.includes(perm);
      const updatedPermissions = exists
        ? prev.permission.filter((p) => p !== perm)
        : [...prev.permission, perm];
      return { ...prev, permission: updatedPermissions };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    confirmUpdate(() => {
      updateUser(
        { id: form.id, data: form },
        {
          onSuccess: () => {
            if (currentUser?.id === form.id) {
              setCurrentUser(form);
            }
            setIsModalOpen(false);
          },
        }
      );
    });
  };

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Manajemen Role & Permission User
          </Heading>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Cari email, nama, atau role user..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              pagination.setPage(1);
            }}
            className="w-full border border-gray-300 px-3 py-1.5 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data user...</p>
        ) : (
          <>
            <table className="w-full text-sm text-gray-700">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-2 px-4 text-left">Email</th>
                  <th className="py-2 px-4 text-left">Role</th>
                  <th className="py-2 px-4 text-left">Jumlah Permission</th>
                  <th className="py-2 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pagination.pageData.length > 0 ? (
                  pagination.pageData.map((u, index) => (
                    <tr key={u.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                      <td className="py-2 px-4">{u.email}</td>
                      <td className="py-2 px-4 capitalize font-semibold">{u.role}</td>
                      <td className="py-2 px-4">{u.permission?.length || 0} akses</td>
                      <td className="py-2 px-4 text-center">
                        {currentUser?.permission?.includes("user.update") && (
                          <Button size="sm" variant="warning" onClick={() => openEditModal(u)}>
                            Ubah Role & Permission
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-gray-500">
                      Data user tidak ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <Pagination {...pagination} />
          </>
        )}
      </Card>

      <UserModal
        isOpen={isModalOpen}
        form={form}
        onRoleChange={handleRoleChange}
        onPermissionToggle={handlePermissionToggle}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default User;
