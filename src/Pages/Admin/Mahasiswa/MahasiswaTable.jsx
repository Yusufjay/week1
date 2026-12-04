import Button from "@/Pages/Admin/Components/Button";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const MahasiswaTable = ({
  data = [],
  onEdit,
  onDelete,
  onDetail,
  getTotalSks = () => 0,
}) => {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-gray-700">
        <thead className="bg-blue-600 text-white">
          <tr>
            <th className="py-2 px-4 text-left">NIM</th>
            <th className="py-2 px-4 text-left">Nama</th>
            <th className="py-2 px-4 text-center">Max SKS</th>
            <th className="py-2 px-4 text-center">SKS Terpakai</th>
            <th className="py-2 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((mhs, index) => {
            const totalSks = getTotalSks(mhs.id);

            return (
              <tr
                key={mhs.id}
                className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}
              >
                <td className="py-2 px-4">{mhs.nim}</td>
                <td className="py-2 px-4">{mhs.nama}</td>
                <td className="py-2 px-4 text-center">{mhs.max_sks || "-"}</td>
                <td className="py-2 px-4 text-center">{totalSks}</td>
                <td className="py-2 px-4 text-center space-x-2 whitespace-nowrap">
                  <Button size="sm" onClick={() => onDetail(mhs.id)}>
                    Detail
                  </Button>
                  {permission.includes("mahasiswa.update") && (
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => onEdit(mhs)}
                    >
                      Edit
                    </Button>
                  )}
                  {permission.includes("mahasiswa.delete") && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onDelete(mhs.id)}
                    >
                      Hapus
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MahasiswaTable;