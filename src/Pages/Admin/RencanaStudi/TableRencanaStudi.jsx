import Button from "@/Pages/Admin/Components/Button";
import Select from "@/Pages/Admin/Components/Select";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

export default function TableRencanaStudi({
  kelas = [],
  allKelas,
  mahasiswa = [],
  dosen = [],
  mataKuliah = [],
  selectedMhs,
  setSelectedMhs,
  selectedDsn,
  setSelectedDsn,
  handleAddMahasiswa,
  handleDeleteMahasiswa,
  handleChangeDosen,
  handleDeleteKelas,
}) {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];
  const canUpdate = permission.includes("rencana-studi.update");
  const canDelete = permission.includes("rencana-studi.delete");

  if (kelas.length === 0) {
    return (
      <p className="text-center italic text-gray-500 py-6">
        Belum ada kelas pada rencana studi.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {kelas.map((kls) => {
        const matkul = mataKuliah.find((m) => m.id === kls.mata_kuliah_id);
        const dosenPengampu = dosen.find((d) => d.id === kls.dosen_id);
        const dosenTotalSks = dosenPengampu
          ? (allKelas || kelas)
              .filter((k) => k.dosen_id === dosenPengampu.id)
              .map(
                (k) =>
                  mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0
              )
              .reduce((a, b) => a + b, 0)
          : 0;
        const mhsIds = kls.mahasiswa_ids || [];
        const mhsInClass = mhsIds
          .map((id) => mahasiswa.find((m) => m.id === id))
          .filter(Boolean);

        return (
          <div key={kls.id} className="border rounded-lg shadow-sm bg-white overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3 px-4 py-3 border-b bg-gray-50">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-100 text-blue-800">
                    {kls.kode || "-"}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {kls.nama || matkul?.nama || "-"}
                  </h3>
                </div>
                <p className="text-sm text-gray-700">
                  Mata Kuliah:{" "}
                  <strong>
                    {matkul ? `${matkul.kode} - ${matkul.nama} (${matkul.sks} SKS)` : "-"}
                  </strong>
                </p>
                <p className="text-sm text-gray-700">
                  Dosen:{" "}
                  <strong>
                    {dosenPengampu
                      ? `${dosenPengampu.nama} (NIDN: ${dosenPengampu.nidn})`
                      : "-"}
                  </strong>
                  {dosenPengampu && (
                    <span className="ml-2 text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      Beban: {dosenTotalSks} / {dosenPengampu.max_sks || 12} SKS
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-600">
                  Jadwal: <strong>{kls.hari || "-"}</strong> | Jam:{" "}
                  <strong>{kls.jam || "-"}</strong> | Ruang:{" "}
                  <strong>{kls.ruang || "-"}</strong>
                </p>
              </div>

              {(canUpdate || (canDelete && mhsInClass.length === 0)) && (
                <div className="flex flex-wrap items-center gap-2">
                  {canUpdate && (
                    <>
                      <Select
                        value={selectedDsn[kls.id] || ""}
                        onChange={(e) =>
                          setSelectedDsn({ ...selectedDsn, [kls.id]: e.target.value })
                        }
                        size="sm"
                        className="w-56"
                      >
                        <option value="">-- Ganti Dosen --</option>
                        {dosen.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.nidn} - {d.nama}
                          </option>
                        ))}
                      </Select>
                      <Button size="sm" onClick={() => handleChangeDosen(kls)}>
                        Simpan
                      </Button>
                    </>
                  )}
                  {canDelete && mhsInClass.length === 0 && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteKelas(kls.id)}
                    >
                      Hapus Kelas
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="py-2 px-4 text-left">No</th>
                    <th className="py-2 px-4 text-left">NIM</th>
                    <th className="py-2 px-4 text-left">Nama Mahasiswa</th>
                    <th className="py-2 px-4 text-center">Total SKS</th>
                    <th className="py-2 px-4 text-center">Max SKS</th>
                    {canUpdate && <th className="py-2 px-4 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {mhsInClass.length > 0 ? (
                    mhsInClass.map((m, i) => {
                      const totalSks = (allKelas || kelas)
                        .filter((k) => (k.mahasiswa_ids || []).includes(m.id))
                        .map(
                          (k) =>
                            mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0
                        )
                        .reduce((a, b) => a + b, 0);

                      return (
                        <tr
                          key={m.id}
                          className={i % 2 === 0 ? "bg-white" : "bg-gray-100"}
                        >
                          <td className="py-2 px-4">{i + 1}</td>
                          <td className="py-2 px-4">{m.nim}</td>
                          <td className="py-2 px-4 font-medium">{m.nama}</td>
                          <td className="py-2 px-4 text-center">{totalSks}</td>
                          <td className="py-2 px-4 text-center">{m.max_sks || 20}</td>
                          {canUpdate && (
                            <td className="py-2 px-4 text-center">
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleDeleteMahasiswa(kls, m.id)}
                              >
                                Hapus
                              </Button>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={canUpdate ? 6 : 5}
                        className="py-3 px-4 text-center italic text-gray-500"
                      >
                        Belum ada mahasiswa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {canUpdate && (
              <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t bg-gray-50">
                <Select
                  value={selectedMhs[kls.id] || ""}
                  onChange={(e) =>
                    setSelectedMhs({ ...selectedMhs, [kls.id]: e.target.value })
                  }
                  size="sm"
                  className="w-64"
                >
                  <option value="">-- Pilih Mahasiswa --</option>
                  {mahasiswa.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nim} - {m.nama}
                    </option>
                  ))}
                </Select>
                <Button
                  size="sm"
                  onClick={() => handleAddMahasiswa(kls, selectedMhs[kls.id])}
                >
                  Tambah Mahasiswa
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
