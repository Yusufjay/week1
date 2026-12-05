import { useMemo, useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import DosenTable from "@/Pages/Admin/Dosen/DosenTable";
import DosenModal from "@/Pages/Admin/Dosen/DosenModal";

import {
  useDosen,
  useStoreDosen,
  useUpdateDosen,
  useDeleteDosen,
} from "@/Utils/Hooks/useDosen";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, nidn: "", nama: "", max_sks: 12 };

const Dosen = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("nidn");
  const [sortOrder, setSortOrder] = useState("asc");

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: dosen = [], isLoading } = useDosen();
  const { data: kelas = [] } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { mutate: store } = useStoreDosen();
  const { mutate: update } = useUpdateDosen();
  const { mutate: remove } = useDeleteDosen();

  const filteredDosen = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? dosen.filter(
          (d) =>
            d.nidn?.toLowerCase().includes(q) ||
            d.nama?.toLowerCase().includes(q)
        )
      : dosen;

    return [...filtered].sort((a, b) => {
      const valA = String(a[sortBy] ?? "").toLowerCase();
      const valB = String(b[sortBy] ?? "").toLowerCase();
      const cmp = valA.localeCompare(valB, "id", { numeric: true });
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [dosen, search, sortBy, sortOrder]);

  const pagination = usePagination(filteredDosen, 5);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const closeModal = () => {
    setForm(emptyForm);
    setIsEdit(false);
    setIsModalOpen(false);
  };

  const openAddModal = () => {
    setIsEdit(false);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (dsn) => {
    setIsEdit(true);
    setForm({
      id: dsn.id,
      nidn: dsn.nidn,
      nama: dsn.nama,
      max_sks: dsn.max_sks || 12,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      nidn: form.nidn.trim(),
      nama: form.nama.trim(),
      max_sks: Number(form.max_sks) || 12,
    };

    if (!payload.nidn || !payload.nama) {
      toastError("NIDN dan Nama wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        update({ id: form.id, data: payload });
        closeModal();
      });
      return;
    }

    const exists = dosen.find((d) => d.nidn === payload.nidn);
    if (exists) {
      toastError("NIDN sudah terdaftar!");
      return;
    }

    store(payload);
    closeModal();
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      remove(id);
    });
  };

  const getTotalSks = (dosenId) => {
    return kelas
      .filter((k) => k.dosen_id === dosenId)
      .map((k) => mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((a, b) => a + b, 0);
  };

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Daftar Dosen
          </Heading>
          {permission.includes("dosen.create") && (
            <Button onClick={openAddModal}>+ Tambah Dosen</Button>
          )}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="Cari NIDN atau nama dosen..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              pagination.setPage(1);
            }}
            className="border border-gray-300 px-3 py-1.5 rounded text-sm flex-grow focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              pagination.setPage(1);
            }}
            className="border border-gray-300 px-3 py-1.5 rounded text-sm bg-white"
          >
            <option value="nidn">Urutkan: NIDN</option>
            <option value="nama">Urutkan: Nama</option>
            <option value="max_sks">Urutkan: Max SKS</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              pagination.setPage(1);
            }}
            className="border border-gray-300 px-3 py-1.5 rounded text-sm bg-white"
          >
            <option value="asc">Asc (A-Z)</option>
            <option value="desc">Desc (Z-A)</option>
          </select>
        </div>

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data dosen...</p>
        ) : (
          permission.includes("dosen.read") && (
            <>
              <DosenTable
                data={pagination.pageData}
                onEdit={openEditModal}
                onDelete={handleDelete}
                getTotalSks={getTotalSks}
              />
              <Pagination {...pagination} />
            </>
          )
        )}
      </Card>

      <DosenModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default Dosen;
