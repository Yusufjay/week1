import { useParams, useNavigate } from "react-router-dom";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";

import { useMahasiswaDetail } from "@/Utils/Hooks/useMahasiswa";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";

const MahasiswaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: mahasiswa, isLoading, isError } = useMahasiswaDetail(id);
  const { data: kelas = [] } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { data: dosen = [] } = useDosen();

  if (isLoading) return <p className="text-center py-6">Memuat data...</p>;

  if (isError || !mahasiswa) {
    return <p className="text-center py-6">Data mahasiswa tidak ditemukan</p>;
  }

  const kelasDiambil = kelas.filter((k) =>
    (k.mahasiswa_ids || []).includes(mahasiswa.id)
  );
  const totalSks = kelasDiambil
    .map((k) => mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
    .reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Detail Mahasiswa
          </Heading>
          <Button size="sm" variant="secondary" onClick={() => navigate(-1)}>
            Kembali
          </Button>
        </div>
        <table className="table-auto text-sm w-full">
          <tbody>
            <tr className="border-b">
              <td className="py-2 px-4 font-medium w-44">NIM</td>
              <td className="py-2 px-4">{mahasiswa.nim}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-medium">Nama</td>
              <td className="py-2 px-4">{mahasiswa.nama}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-medium">Max SKS</td>
              <td className="py-2 px-4">{mahasiswa.max_sks || 20} SKS</td>
            </tr>
            <tr>
              <td className="py-2 px-4 font-medium">Total SKS Diambil</td>
              <td className="py-2 px-4">{totalSks} SKS</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card>
        <Heading as="h2" className="mb-4 text-left">
          Rencana Studi / Kelas yang Diambil
        </Heading>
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
                  const mk = mataKuliah.find((m) => m.id === kls.mata_kuliah_id);
                  const dsn = dosen.find((d) => d.id === kls.dosen_id);

                  return (
                    <tr
                      key={kls.id}
                      className={idx % 2 === 0 ? "bg-white" : "bg-gray-100"}
                    >
                      <td className="py-2 px-4 font-medium">{kls.kode || "-"}</td>
                      <td className="py-2 px-4">{kls.nama || "-"}</td>
                      <td className="py-2 px-4">
                        {mk ? `${mk.kode} - ${mk.nama} (${mk.sks} SKS)` : "-"}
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
                    className="py-4 px-4 text-center italic text-gray-500"
                  >
                    Mahasiswa ini belum mengambil kelas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default MahasiswaDetail;
