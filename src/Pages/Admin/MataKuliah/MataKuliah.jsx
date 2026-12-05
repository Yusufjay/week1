import { useMemo, useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import MataKuliahTable from "@/Pages/Admin/MataKuliah/MataKuliahTable";
import MataKuliahModal from "@/Pages/Admin/MataKuliah/MataKuliahModal";

import {
  useMataKuliah,
  useStoreMataKuliah,
  useUpdateMataKuliah,
  useDeleteMataKuliah,
} from "@/Utils/Hooks/useMataKuliah";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, kode: "", nama: "", sks: "" };

const MataKuliah = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("kode");
  const [sortOrder, setSortOrder] = useState("asc");

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: mataKuliah = [], isLoading } = useMataKuliah();
  const { mutate: store } = useStoreMataKuliah();
  const { mutate: update } = useUpdateMataKuliah();
  const { mutate: remove } = useDeleteMataKuliah();

  const filteredMataKuliah = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? mataKuliah.filter(
          (m) =>
            m.kode?.toLowerCase().includes(q) ||
            m.nama?.toLowerCase().includes(q)
        )
      : mataKuliah;

    return [...filtered].sort((a, b) => {
      const valA = String(a[sortBy] ?? "").toLowerCase();
      const valB = String(b[sortBy] ?? "").toLowerCase();
      const cmp = valA.localeCompare(valB, "id", { numeric: true });
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [mataKuliah, search, sortBy, sortOrder]);

  const pagination = usePagination(filteredMataKuliah, 5);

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

  const openEditModal = (mk) => {
    setIsEdit(true);
    setForm({ id: mk.id, kode: mk.kode, nama: mk.nama, sks: mk.sks });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      kode: form.kode.trim(),
      nama: form.nama.trim(),
      sks: Number(form.sks),
    };

    if (!payload.kode || !payload.nama || !form.sks) {
      toastError("Kode, Nama, dan SKS wajib diisi");
      return;
    }

    if (!Number.isInteger(payload.sks) || payload.sks < 1 || payload.sks > 6) {
      toastError("SKS harus berupa angka 1 - 6");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        update({ id: form.id, data: payload });
        closeModal();
      });
      return;
    }

    const exists = mataKuliah.find((m) => m.kode === payload.kode);
    if (exists) {
      toastError("Kode mata kuliah sudah terdaftar!");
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

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Daftar Mata Kuliah
          </Heading>
          {permission.includes("matakuliah.create") && (
            <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
          )}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="Cari kode atau nama mata kuliah..."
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
            <option value="kode">Urutkan: Kode</option>
            <option value="nama">Urutkan: Nama</option>
            <option value="sks">Urutkan: SKS</option>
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
          <p className="text-center py-4 text-gray-500">Memuat data mata kuliah...</p>
        ) : (
          permission.includes("matakuliah.read") && (
            <>
              <MataKuliahTable
                data={pagination.pageData}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
              <Pagination {...pagination} />
            </>
          )
        )}
      </Card>

      <MataKuliahModal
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

export default MataKuliah;
