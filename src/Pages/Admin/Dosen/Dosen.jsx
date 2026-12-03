import { useState, useEffect } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import DosenTable from "@/Pages/Admin/Dosen/DosenTable";
import DosenModal from "@/Pages/Admin/Dosen/DosenModal";

import {
  getAllDosen,
  storeDosen,
  updateDosen,
  deleteDosen,
} from "@/Utils/Apis/DosenApi";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { id: null, nidn: "", nama: "" };

const Dosen = () => {
  const [dosen, setDosen] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const fetchDosen = async () => {
    try {
      const res = await getAllDosen();
      setDosen(res.data);
    } catch {
      toastError("Gagal mengambil data dosen");
    }
  };

  useEffect(() => {
    fetchDosen();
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

  const openEditModal = (dsn) => {
    setIsEdit(true);
    setForm({ id: dsn.id, nidn: dsn.nidn, nama: dsn.nama });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { nidn: form.nidn.trim(), nama: form.nama.trim() };

    if (!payload.nidn || !payload.nama) {
      toastError("NIDN dan Nama wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(async () => {
        try {
          await updateDosen(form.id, payload);
          toastSuccess("Data dosen berhasil diperbarui");
          closeModal();
          fetchDosen();
        } catch {
          toastError("Gagal memperbarui data dosen");
        }
      });
      return;
    }

    const exists = dosen.find((d) => d.nidn === payload.nidn);
    if (exists) {
      toastError("NIDN sudah terdaftar!");
      return;
    }

    try {
      await storeDosen(payload);
      toastSuccess("Data dosen berhasil ditambahkan");
      closeModal();
      fetchDosen();
    } catch {
      toastError("Gagal menambahkan data dosen");
    }
  };

  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await deleteDosen(id);
        toastSuccess("Data dosen berhasil dihapus");
        fetchDosen();
      } catch {
        toastError("Gagal menghapus data dosen");
      }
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

        {permission.includes("dosen.read") && (
          <DosenTable
            data={dosen}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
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
