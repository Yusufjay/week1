import { useState, useEffect } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MataKuliahTable from "@/Pages/Admin/MataKuliah/MataKuliahTable";
import MataKuliahModal from "@/Pages/Admin/MataKuliah/MataKuliahModal";

import {
  getAllMataKuliah,
  storeMataKuliah,
  updateMataKuliah,
  deleteMataKuliah,
} from "@/Utils/Apis/MataKuliahApi";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, kode: "", nama: "", sks: "" };

const MataKuliah = () => {
  const [mataKuliah, setMataKuliah] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const fetchMataKuliah = async () => {
    try {
      const res = await getAllMataKuliah();
      setMataKuliah(res.data);
    } catch {
      toastError("Gagal mengambil data mata kuliah");
    }
  };

  useEffect(() => {
    fetchMataKuliah();
  }, []);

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

  const handleSubmit = async (e) => {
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
      confirmUpdate(async () => {
        try {
          await updateMataKuliah(form.id, payload);
          toastSuccess("Mata kuliah berhasil diperbarui");
          closeModal();
          fetchMataKuliah();
        } catch {
          toastError("Gagal memperbarui mata kuliah");
        }
      });
      return;
    }

    const exists = mataKuliah.find((m) => m.kode === payload.kode);
    if (exists) {
      toastError("Kode mata kuliah sudah terdaftar!");
      return;
    }

    try {
      await storeMataKuliah(payload);
      toastSuccess("Mata kuliah berhasil ditambahkan");
      closeModal();
      fetchMataKuliah();
    } catch {
      toastError("Gagal menambahkan mata kuliah");
    }
  };

  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await deleteMataKuliah(id);
        toastSuccess("Mata kuliah berhasil dihapus");
        fetchMataKuliah();
      } catch {
        toastError("Gagal menghapus mata kuliah");
      }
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

        {permission.includes("matakuliah.read") && (
          <MataKuliahTable
            data={mataKuliah}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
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
