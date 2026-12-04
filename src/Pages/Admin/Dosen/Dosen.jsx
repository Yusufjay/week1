import { useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import DosenTable from "@/Pages/Admin/Dosen/DosenTable";
import DosenModal from "@/Pages/Admin/Dosen/DosenModal";

import {
  useDosen,
  useStoreDosen,
  useUpdateDosen,
  useDeleteDosen,
} from "@/Utils/Hooks/useDosen";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, nidn: "", nama: "", max_sks: 12 };

const Dosen = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: dosen = [], isLoading } = useDosen();
  const { mutate: store } = useStoreDosen();
  const { mutate: update } = useUpdateDosen();
  const { mutate: remove } = useDeleteDosen();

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

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data dosen...</p>
        ) : (
          permission.includes("dosen.read") && (
            <DosenTable
              data={dosen}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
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
