import { useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import KelasTable from "@/Pages/Admin/Kelas/KelasTable";
import KelasModal from "@/Pages/Admin/Kelas/KelasModal";

import {
  useKelas,
  useStoreKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = {
  id: null,
  kode: "",
  nama: "",
  mata_kuliah_id: "",
  dosen_id: "",
  hari: "",
  jam: "",
  ruang: "",
  mahasiswa_ids: [],
};

const Kelas = () => {
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: kelas = [], isLoading } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { data: dosen = [] } = useDosen();

  const { mutate: store } = useStoreKelas();
  const { mutate: update } = useUpdateKelas();
  const { mutate: remove } = useDeleteKelas();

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

  const openEditModal = (kls) => {
    setIsEdit(true);
    setForm({
      id: kls.id,
      kode: kls.kode || "",
      nama: kls.nama || "",
      mata_kuliah_id: kls.mata_kuliah_id || "",
      dosen_id: kls.dosen_id || "",
      hari: kls.hari || "",
      jam: kls.jam || "",
      ruang: kls.ruang || "",
      mahasiswa_ids: kls.mahasiswa_ids || [],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      kode: form.kode.trim(),
      nama: form.nama.trim(),
      mata_kuliah_id: form.mata_kuliah_id,
      dosen_id: form.dosen_id,
      hari: form.hari,
      jam: form.jam.trim(),
      ruang: form.ruang.trim(),
      mahasiswa_ids: form.mahasiswa_ids || [],
    };

    if (
      !payload.kode ||
      !payload.nama ||
      !payload.mata_kuliah_id ||
      !payload.dosen_id ||
      !payload.hari ||
      !payload.jam ||
      !payload.ruang
    ) {
      toastError("Semua field kelas wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        update({ id: form.id, data: payload });
        closeModal();
      });
      return;
    }

    const exists = kelas.find((k) => k.kode === payload.kode);
    if (exists) {
      toastError("Kode kelas sudah terdaftar!");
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
            Daftar Kelas
          </Heading>
          {permission.includes("kelas.create") && (
            <Button onClick={openAddModal}>+ Tambah Kelas</Button>
          )}
        </div>

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data kelas...</p>
        ) : (
          permission.includes("kelas.read") && (
            <KelasTable
              data={kelas}
              mataKuliah={mataKuliah}
              dosen={dosen}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          )
        )}
      </Card>

      <KelasModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        mataKuliah={mataKuliah}
        dosen={dosen}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default Kelas;
