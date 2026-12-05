import Button from "@/Pages/Admin/Components/Button";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const DosenTable = ({ data = [], onEdit, onDelete, getTotalSks = () => 0 }) => {
  const { user } = useAuthStateContext();
  const permission = user?.permission || [];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-gray-700">
        <thead className="bg-blue-600 text-white">
          <tr>
            <th className="py-2 px-4 text-left">NIDN</th>
            <th className="py-2 px-4 text-left">Nama Dosen</th>
            <th className="py-2 px-4 text-center">SKS Mengajar / Max SKS</th>
            <th className="py-2 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={4} className="py-4 text-center text-gray-500">
                Belum ada data dosen
              </td>
            </tr>
          )}
          {data.map((dsn, index) => {
            const totalSks = getTotalSks(dsn.id);
            return (
              <tr
                key={dsn.id}
                className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}
              >
                <td className="py-2 px-4">{dsn.nidn}</td>
                <td className="py-2 px-4">{dsn.nama}</td>
                <td className="py-2 px-4 text-center">
                  {totalSks} / {dsn.max_sks || 12} SKS
                </td>
                <td className="py-2 px-4 text-center space-x-2 whitespace-nowrap">
                  {permission.includes("dosen.update") && (
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => onEdit(dsn)}
                    >
                      Edit
                    </Button>
                  )}
                  {permission.includes("dosen.delete") && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onDelete(dsn.id)}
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

export default DosenTable;
