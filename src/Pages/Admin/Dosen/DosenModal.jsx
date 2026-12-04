import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const DosenModal = ({ isOpen, isEdit, form, onChange, onClose, onSubmit }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isEdit ? "Edit Data Dosen" : "Tambah Data Dosen"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-xl"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-4 space-y-4">
          <div>
            <Label htmlFor="nidn">NIDN</Label>
            <Input
              type="text"
              name="nidn"
              value={form.nidn}
              onChange={onChange}
              readOnly={isEdit}
              placeholder="Masukkan NIDN"
              required
            />
          </div>
          <div>
            <Label htmlFor="nama">Nama Dosen</Label>
            <Input
              type="text"
              name="nama"
              value={form.nama}
              onChange={onChange}
              placeholder="Masukkan Nama Dosen"
              required
            />
          </div>
          <div>
            <Label htmlFor="max_sks">Max SKS Mengajar</Label>
            <Input
              type="number"
              name="max_sks"
              min="1"
              max="24"
              value={form.max_sks}
              onChange={onChange}
              placeholder="Masukkan Max SKS"
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DosenModal;
