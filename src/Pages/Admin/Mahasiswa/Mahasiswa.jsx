import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";

import {
  useMahasiswa,
  useStoreMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, nim: "", nama: "", max_sks: 20 };

const Mahasiswa = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("nim");
  const [sortOrder, setSortOrder] = useState("asc");

  const navigate = useNavigate();
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: mahasiswa = [], isLoading } = useMahasiswa();
  const { data: kelas = [] } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();

  const { mutate: store } = useStoreMahasiswa();
  const { mutate: update } = useUpdateMahasiswa();
  const { mutate: remove } = useDeleteMahasiswa();

  const filteredMahasiswa = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? mahasiswa.filter(
          (m) =>
            m.nim?.toLowerCase().includes(q) ||
            m.nama?.toLowerCase().includes(q)
        )
      : mahasiswa;

    return [...filtered].sort((a, b) => {
      const valA = String(a[sortBy] ?? "").toLowerCase();
      const valB = String(b[sortBy] ?? "").toLowerCase();
      const cmp = valA.localeCompare(valB, "id", { numeric: true });
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [mahasiswa, search, sortBy, sortOrder]);

  const pagination = usePagination(filteredMahasiswa, 5);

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

  const openEditModal = (mhs) => {
    setIsEdit(true);
    setForm({
      id: mhs.id,
      nim: mhs.nim,
      nama: mhs.nama,
      max_sks: mhs.max_sks || 20,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      nim: form.nim.trim(),
      nama: form.nama.trim(),
      max_sks: Number(form.max_sks),
    };

    if (!payload.nim || !payload.nama || !payload.max_sks) {
      toastError("NIM, Nama, dan Max SKS wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        update({ id: form.id, data: payload });
        closeModal();
      });
      return;
    }

    const exists = mahasiswa.find((m) => m.nim === payload.nim);
    if (exists) {
      toastError("NIM sudah terdaftar!");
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

  const getTotalSks = (mhsId) => {
    return kelas
      .filter((k) => (k.mahasiswa_ids || []).includes(mhsId))
      .map((k) => mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((a, b) => a + b, 0);
  };

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Daftar Mahasiswa
          </Heading>
          {permission.includes("mahasiswa.create") && (
            <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>
          )}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="Cari NIM atau nama mahasiswa..."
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
            <option value="nim">Urutkan: NIM</option>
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
          <p className="text-center py-4 text-gray-500">Memuat data mahasiswa...</p>
        ) : (
          permission.includes("mahasiswa.read") && (
            <>
              <MahasiswaTable
                data={pagination.pageData}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onDetail={(id) => navigate(`/admin/mahasiswa/${id}`)}
                getTotalSks={getTotalSks}
              />
              <Pagination {...pagination} />
            </>
          )
        )}
      </Card>

      <MahasiswaModal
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

export default Mahasiswa;
