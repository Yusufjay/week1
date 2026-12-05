import { useMemo, useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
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
import { usePagination } from "@/Utils/Hooks/usePagination";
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
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("kode");
  const [sortOrder, setSortOrder] = useState("asc");

  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: kelas = [], isLoading } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { data: dosen = [] } = useDosen();

  const { mutate: store } = useStoreKelas();
  const { mutate: update } = useUpdateKelas();
  const { mutate: remove } = useDeleteKelas();

  const filteredKelas = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? kelas.filter((k) => {
          const mk = mataKuliah.find((m) => m.id === k.mata_kuliah_id);
          const dsn = dosen.find((d) => d.id === k.dosen_id);
          return [
            k.kode,
            k.nama,
            k.hari,
            k.ruang,
            mk?.kode,
            mk?.nama,
            dsn?.nidn,
            dsn?.nama,
          ].some((v) => v?.toLowerCase().includes(q));
        })
      : kelas;

    return [...filtered].sort((a, b) => {
      const valA = String(a[sortBy] ?? "").toLowerCase();
      const valB = String(b[sortBy] ?? "").toLowerCase();
      const cmp = valA.localeCompare(valB, "id", { numeric: true });
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [kelas, mataKuliah, dosen, search, sortBy, sortOrder]);

  const pagination = usePagination(filteredKelas, 5);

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

    // Aturan Tugas 13: 1 Mata Kuliah hanya boleh memiliki 1 Dosen / 1 Kelas
    const mkDipakai = kelas.find(
      (k) =>
        k.mata_kuliah_id === payload.mata_kuliah_id &&
        (!isEdit || k.id !== form.id)
    );
    if (mkDipakai) {
      toastError("Mata kuliah ini sudah memiliki kelas & dosen pengampu!");
      return;
    }

    // Validasi Max SKS Dosen
    const kelasSks =
      mataKuliah.find((m) => m.id === payload.mata_kuliah_id)?.sks || 0;
    const totalSksDosen = kelas
      .filter(
        (k) => k.dosen_id === payload.dosen_id && (!isEdit || k.id !== form.id)
      )
      .map((k) => mataKuliah.find((m) => m.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((acc, curr) => acc + curr, 0);
    const maxSksDosen =
      dosen.find((d) => d.id === payload.dosen_id)?.max_sks || 12;

    if (totalSksDosen + kelasSks > maxSksDosen) {
      toastError(`Dosen melebihi batas maksimal SKS (${maxSksDosen} SKS)`);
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

  const mataKuliahTersedia = useMemo(() => {
    const dipakai = kelas
      .filter((k) => !isEdit || k.id !== form.id)
      .map((k) => k.mata_kuliah_id);
    return mataKuliah.filter((m) => !dipakai.includes(m.id));
  }, [kelas, mataKuliah, isEdit, form.id]);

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

        {/* Search & Sort */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="Cari kode kelas, mata kuliah, dosen, hari, atau ruang..."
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
            <option value="kode">Urutkan: Kode Kelas</option>
            <option value="nama">Urutkan: Nama Kelas</option>
            <option value="hari">Urutkan: Hari</option>
            <option value="ruang">Urutkan: Ruang</option>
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
          <p className="text-center py-4 text-gray-500">Memuat data kelas...</p>
        ) : (
          permission.includes("kelas.read") && (
            <>
              <KelasTable
                data={pagination.pageData}
                mataKuliah={mataKuliah}
                dosen={dosen}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
              <Pagination {...pagination} />
            </>
          )
        )}
      </Card>

      <KelasModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        mataKuliah={mataKuliahTersedia}
        dosen={dosen}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default Kelas;
