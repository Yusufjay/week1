import { useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MataKuliahTable from "@/Pages/Admin/MataKuliah/MataKuliahTable";
import MataKuliahModal from "@/Pages/Admin/MataKuliah/MataKuliahModal";

import {
  useMataKuliah,
  useStoreMataKuliah,
  useUpdateMataKuliah,
  useDeleteMataKuliah,
} from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, kode: "", nama: "", sks: "" };

const MataKuliah = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: mataKuliah = [], isLoading } = useMataKuliah();
  const { mutate: store } = useStoreMataKuliah();
  const { mutate: update } = useUpdateMataKuliah();
  const { mutate: remove } = useDeleteMataKuliah();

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

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data mata kuliah...</p>
        ) : (
          permission.includes("matakuliah.read") && (
            <MataKuliahTable
              data={mataKuliah}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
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
