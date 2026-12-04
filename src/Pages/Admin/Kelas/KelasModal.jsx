import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";
import Select from "@/Pages/Admin/Components/Select";

const HARI_OPTIONS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const KelasModal = ({
  isOpen,
  isEdit,
  form,
  mataKuliah = [],
  dosen = [],
  onChange,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isEdit ? "Edit Kelas" : "Tambah Kelas"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-xl"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-4 space-y-4">
          <div>
            <Label htmlFor="kode">Kode Kelas</Label>
            <Input
              type="text"
              name="kode"
              value={form.kode}
              onChange={onChange}
              placeholder="Contoh: A11.4701-01"
              required
            />
          </div>

          <div>
            <Label htmlFor="nama">Nama Kelas</Label>
            <Input
              type="text"
              name="nama"
              value={form.nama}
              onChange={onChange}
              placeholder="Masukkan Nama Kelas"
              required
            />
          </div>

          <div>
            <Label htmlFor="mata_kuliah_id">Mata Kuliah</Label>
            <Select
              name="mata_kuliah_id"
              value={form.mata_kuliah_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {mataKuliah.map((mk) => (
                <option key={mk.id} value={mk.id}>
                  {mk.kode} - {mk.nama} ({mk.sks} SKS)
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="dosen_id">Dosen Pengampu</Label>
            <Select
              name="dosen_id"
              value={form.dosen_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Dosen --</option>
              {dosen.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nidn} - {d.nama}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="hari">Hari</Label>
              <Select
                name="hari"
                value={form.hari}
                onChange={onChange}
                required
              >
                <option value="">-- Pilih Hari --</option>
                {HARI_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="jam">Jam</Label>
              <Input
                type="text"
                name="jam"
                value={form.jam}
                onChange={onChange}
                placeholder="Contoh: 08:40 - 10:20"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="ruang">Ruang</Label>
            <Input
              type="text"
              name="ruang"
              value={form.ruang}
              onChange={onChange}
              placeholder="Contoh: H.4.1"
              required
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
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

export default KelasModal;
