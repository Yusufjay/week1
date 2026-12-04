import Button from "@/Pages/Admin/Components/Button";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const KelasTable = ({
  data = [],
  mataKuliah = [],
  dosen = [],
  onEdit,
  onDelete,
}) => {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  return (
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
            <th className="py-2 px-4 text-center">Peserta</th>
            <th className="py-2 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((kls, index) => {
              const mk = mataKuliah.find((m) => m.id === kls.mata_kuliah_id);
              const dsn = dosen.find((d) => d.id === kls.dosen_id);

              return (
                <tr
                  key={kls.id}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}
                >
                  <td className="py-2 px-4 font-medium">{kls.kode || "-"}</td>
                  <td className="py-2 px-4">{kls.nama || "-"}</td>
                  <td className="py-2 px-4">
                    {mk ? (
                      <div>
                        <div className="font-medium">{mk.nama}</div>
                        <div className="text-xs text-gray-500">
                          {mk.kode} ({mk.sks} SKS)
                        </div>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="py-2 px-4">
                    {dsn ? (
                      <div>
                        <div className="font-medium">{dsn.nama}</div>
                        <div className="text-xs text-gray-500">NIDN: {dsn.nidn}</div>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="py-2 px-4">{kls.hari || "-"}</td>
                  <td className="py-2 px-4">{kls.jam || "-"}</td>
                  <td className="py-2 px-4">{kls.ruang || "-"}</td>
                  <td className="py-2 px-4 text-center">
                    {kls.mahasiswa_ids?.length || 0} mhs
                  </td>
                  <td className="py-2 px-4 text-center space-x-2 whitespace-nowrap">
                    {permission.includes("kelas.update") && (
                      <Button
                        size="sm"
                        variant="warning"
                        onClick={() => onEdit(kls)}
                      >
                        Edit
                      </Button>
                    )}
                    {permission.includes("kelas.delete") && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onDelete(kls.id)}
                      >
                        Hapus
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan="9"
                className="py-4 px-4 text-center italic text-gray-500"
              >
                Belum ada data kelas.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default KelasTable;
