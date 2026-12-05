import { useMemo, useState } from "react";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import TableRencanaStudi from "@/Pages/Admin/RencanaStudi/TableRencanaStudi";
import ModalRencanaStudi from "@/Pages/Admin/RencanaStudi/ModalRencanaStudi";

import {
  useKelas,
  useStoreKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = {
  kode: "",
  nama: "",
  mata_kuliah_id: "",
  dosen_id: "",
  hari: "",
  jam: "",
  ruang: "",
};

const RencanaStudi = () => {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  const { data: kelas = [], isLoading } = useKelas();
  const { data: dosen = [] } = useDosen();
  const { data: mahasiswa = [] } = useMahasiswa();
  const { data: mataKuliah = [] } = useMataKuliah();

  const { mutate: storeKelas } = useStoreKelas();
  const { mutate: updateKelas } = useUpdateKelas();
  const { mutate: deleteKelas } = useDeleteKelas();

  const [selectedMhs, setSelectedMhs] = useState({});
  const [selectedDsn, setSelectedDsn] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("kelas"); // "kelas" | "mahasiswa"
  const [search, setSearch] = useState("");

  const filteredKelas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return kelas;
    return kelas.filter((k) => {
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
    });
  }, [kelas, mataKuliah, dosen, search]);

  const filteredMahasiswa = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mahasiswa;
    return mahasiswa.filter(
      (m) =>
        m.nim?.toLowerCase().includes(q) || m.nama?.toLowerCase().includes(q)
    );
  }, [mahasiswa, search]);

  const kelasPagination = usePagination(filteredKelas, 5);
  const mahasiswaPagination = usePagination(filteredMahasiswa, 5);

  const getMaxSks = (id) => mahasiswa.find((m) => m.id === id)?.max_sks || 20;
  const getDosenMaxSks = (id) => dosen.find((d) => d.id === id)?.max_sks || 12;

  const handleAddMahasiswa = (kelasItem, mhsId) => {
    if (!mhsId) {
      toastError("Pilih mahasiswa terlebih dahulu");
      return;
    }

    const mhsIds = kelasItem.mahasiswa_ids || [];
    if (mhsIds.includes(mhsId)) {
      toastError("Mahasiswa sudah terdaftar di kelas ini");
      return;
    }

    const matkul = mataKuliah.find((m) => m.id === kelasItem.mata_kuliah_id);
    const sks = matkul?.sks || 0;

    const totalSksMahasiswa = kelas
      .filter((k) => (k.mahasiswa_ids || []).includes(mhsId))
      .map((k) => mataKuliah.find((m) => m.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((acc, curr) => acc + curr, 0);

    const maxSks = getMaxSks(mhsId);

    if (totalSksMahasiswa + sks > maxSks) {
      toastError(`SKS melebihi batas maksimal mahasiswa (${maxSks} SKS)`);
      return;
    }

    const updated = {
      ...kelasItem,
      mahasiswa_ids: [...mhsIds, mhsId],
    };

    updateKelas({
      id: kelasItem.id,
      data: updated,
      successMessage: "Mahasiswa berhasil ditambahkan ke kelas",
    });
    setSelectedMhs((prev) => ({ ...prev, [kelasItem.id]: "" }));
  };

  const handleDeleteMahasiswa = (kelasItem, mhsId) => {
    const updated = {
      ...kelasItem,
      mahasiswa_ids: (kelasItem.mahasiswa_ids || []).filter((id) => id !== mhsId),
    };

    updateKelas({
      id: kelasItem.id,
      data: updated,
      successMessage: "Mahasiswa berhasil dihapus dari kelas",
    });
  };

  const handleChangeDosen = (kelasItem) => {
    const dsnId = selectedDsn[kelasItem.id];
    if (!dsnId) {
      toastError("Pilih dosen terlebih dahulu");
      return;
    }

    const totalSksDosen = kelas
      .filter((k) => k.dosen_id === dsnId && k.id !== kelasItem.id)
      .map((k) => mataKuliah.find((m) => m.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((acc, curr) => acc + curr, 0);

    const kelasSks =
      mataKuliah.find((m) => m.id === kelasItem.mata_kuliah_id)?.sks || 0;
    const maxSks = getDosenMaxSks(dsnId);

    if (totalSksDosen + kelasSks > maxSks) {
      toastError(`Dosen melebihi batas maksimal SKS (${maxSks} SKS)`);
      return;
    }

    updateKelas({
      id: kelasItem.id,
      data: { ...kelasItem, dosen_id: dsnId },
      successMessage: "Dosen pengampu berhasil diperbarui",
    });
    setSelectedDsn((prev) => ({ ...prev, [kelasItem.id]: "" }));
  };

  const handleDeleteKelas = (kelasId) => {
    confirmDelete(() => {
      deleteKelas(kelasId);
    });
  };

  const openAddModal = () => {
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const mataKuliahSudahDipakai = useMemo(
    () => kelas.map((k) => k.mata_kuliah_id),
    [kelas]
  );

  const mataKuliahBelumAdaKelas = useMemo(
    () => mataKuliah.filter((m) => !mataKuliahSudahDipakai.includes(m.id)),
    [mataKuliah, mataKuliahSudahDipakai]
  );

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
      mahasiswa_ids: [],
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

    const exists = kelas.find((k) => k.kode === payload.kode);
    if (exists) {
      toastError("Kode kelas sudah terdaftar!");
      return;
    }

    // Aturan Tugas 13: 1 Mata Kuliah hanya boleh memiliki 1 Dosen / 1 Kelas
    const mkDipakai = kelas.find((k) => k.mata_kuliah_id === payload.mata_kuliah_id);
    if (mkDipakai) {
      toastError("Mata kuliah ini sudah memiliki dosen pengampu!");
      return;
    }

    // Validasi Max SKS Dosen saat membuat kelas baru
    const kelasSks =
      mataKuliah.find((m) => m.id === payload.mata_kuliah_id)?.sks || 0;
    const totalSksDosen = kelas
      .filter((k) => k.dosen_id === payload.dosen_id)
      .map((k) => mataKuliah.find((m) => m.id === k.mata_kuliah_id)?.sks || 0)
      .reduce((acc, curr) => acc + curr, 0);
    const maxSksDosen = getDosenMaxSks(payload.dosen_id);

    if (totalSksDosen + kelasSks > maxSksDosen) {
      toastError(`Dosen melebihi batas maksimal SKS (${maxSksDosen} SKS)`);
      return;
    }

    storeKelas(payload);
    setIsModalOpen(false);
  };

  return (
    <>
      <Card>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Rencana Studi (KRS)
          </Heading>
          {permission.includes("rencana-studi.create") && (
            <Button onClick={openAddModal}>+ Tambah Kelas</Button>
          )}
        </div>

        {/* Switcher tampilan per Kelas / per Mahasiswa */}
        <div className="flex border-b mb-4 space-x-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("kelas");
              setSearch("");
            }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition cursor-pointer ${
              activeTab === "kelas"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Kelola per Kelas
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("mahasiswa");
              setSearch("");
            }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition cursor-pointer ${
              activeTab === "mahasiswa"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Ringkasan per Mahasiswa
          </button>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder={
              activeTab === "kelas"
                ? "Cari kode kelas, mata kuliah, dosen, hari, atau ruang..."
                : "Cari NIM atau nama mahasiswa..."
            }
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              kelasPagination.setPage(1);
              mahasiswaPagination.setPage(1);
            }}
            className="w-full border border-gray-300 px-3 py-1.5 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {isLoading ? (
          <p className="text-center py-4 text-gray-500">Memuat data rencana studi...</p>
        ) : !permission.includes("rencana-studi.read") ? (
          <p className="text-center italic text-gray-500 py-4">
            Anda tidak memiliki izin untuk melihat rencana studi.
          </p>
        ) : activeTab === "kelas" ? (
          <>
            <TableRencanaStudi
              kelas={kelasPagination.pageData}
              allKelas={kelas}
              mahasiswa={mahasiswa}
              dosen={dosen}
              mataKuliah={mataKuliah}
              selectedMhs={selectedMhs}
              setSelectedMhs={setSelectedMhs}
              selectedDsn={selectedDsn}
              setSelectedDsn={setSelectedDsn}
              handleAddMahasiswa={handleAddMahasiswa}
              handleDeleteMahasiswa={handleDeleteMahasiswa}
              handleChangeDosen={handleChangeDosen}
              handleDeleteKelas={handleDeleteKelas}
            />
            <Pagination {...kelasPagination} />
          </>
        ) : (
          <>
            <div className="space-y-6">
              {mahasiswaPagination.pageData.length > 0 ? (
                mahasiswaPagination.pageData.map((mhs) => {
                  const kelasDiambil = kelas.filter((k) =>
                    (k.mahasiswa_ids || []).includes(mhs.id)
                  );
                  const totalSks = kelasDiambil
                    .map(
                      (k) =>
                        mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0
                    )
                    .reduce((a, b) => a + b, 0);

                  return (
                    <div
                      key={mhs.id}
                      className="border rounded-lg shadow-sm bg-white overflow-hidden"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-3 border-b bg-gray-50">
                        <div>
                          <h3 className="text-base font-semibold text-gray-800">
                            {mhs.nama}{" "}
                            <span className="text-sm font-normal text-gray-500">
                              (NIM: {mhs.nim})
                            </span>
                          </h3>
                        </div>
                        <span className="text-sm font-medium text-blue-700 bg-blue-50 px-3 py-1 rounded">
                          Total SKS: {totalSks} / {mhs.max_sks || 20} SKS
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-gray-700">
                          <thead className="bg-blue-600 text-white">
                            <tr>
                              <th className="py-2 px-4 text-left">Kode Kelas</th>
                              <th className="py-2 px-4 text-left">Nama Kelas</th>
                              <th className="py-2 px-4 text-left">Mata Kuliah</th>
                              <th className="py-2 px-4 text-left">Dosen Pengampu</th>
                              <th className="py-2 px-4 text-left">Hari</th>
                              <th className="py-2 px-4 text-left">Jam</th>
                              <th className="py-2 px-4 text-left">Ruang</th>
                            </tr>
                          </thead>
                          <tbody>
                            {kelasDiambil.length > 0 ? (
                              kelasDiambil.map((kls, idx) => {
                                const mk = mataKuliah.find(
                                  (m) => m.id === kls.mata_kuliah_id
                                );
                                const dsn = dosen.find((d) => d.id === kls.dosen_id);

                                return (
                                  <tr
                                    key={kls.id}
                                    className={
                                      idx % 2 === 0 ? "bg-white" : "bg-gray-100"
                                    }
                                  >
                                    <td className="py-2 px-4 font-medium">
                                      {kls.kode || "-"}
                                    </td>
                                    <td className="py-2 px-4">{kls.nama || "-"}</td>
                                    <td className="py-2 px-4">
                                      {mk
                                        ? `${mk.kode} - ${mk.nama} (${mk.sks} SKS)`
                                        : "-"}
                                    </td>
                                    <td className="py-2 px-4">
                                      {dsn ? `${dsn.nama} (NIDN: ${dsn.nidn})` : "-"}
                                    </td>
                                    <td className="py-2 px-4">{kls.hari || "-"}</td>
                                    <td className="py-2 px-4">{kls.jam || "-"}</td>
                                    <td className="py-2 px-4">{kls.ruang || "-"}</td>
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td
                                  colSpan="7"
                                  className="py-3 px-4 text-center italic text-gray-500"
                                >
                                  Belum mengambil kelas.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center italic text-gray-500 py-4">
                  Mahasiswa tidak ditemukan.
                </p>
              )}
            </div>
            <Pagination {...mahasiswaPagination} />
          </>
        )}
      </Card>

      <ModalRencanaStudi
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onChange={handleChange}
        onSubmit={handleSubmit}
        form={form}
        dosen={dosen}
        mataKuliah={mataKuliahBelumAdaKelas}
      />
    </>
  );
};

export default RencanaStudi;
