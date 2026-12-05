import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { useChartData } from "@/Utils/Hooks/useChart";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { useKelas } from "@/Utils/Hooks/useKelas";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1"];

const Dashboard = () => {
  const { data = {}, isLoading, isError } = useChartData();
  const { data: mahasiswa = [] } = useMahasiswa();
  const { data: dosen = [] } = useDosen();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { data: kelas = [] } = useKelas();

  const {
    students = [],
    genderRatio = [],
    registrations = [],
    gradeDistribution = [],
    lecturerRanks = [],
  } = data;

  const stats = [
    { label: "Total Mahasiswa", value: mahasiswa.length, border: "border-l-blue-500" },
    { label: "Total Dosen", value: dosen.length, border: "border-l-emerald-500" },
    { label: "Total Mata Kuliah", value: mataKuliah.length, border: "border-l-amber-500" },
    { label: "Total Kelas Aktif", value: kelas.length, border: "border-l-purple-500" },
  ];

  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">Memuat data statistik dashboard...</div>;
  }

  if (isError) {
    return (
      <div className="p-6 text-center text-red-500">
        Gagal memuat data chart. Pastikan JSON Server (npm run serve) sedang berjalan.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard Statistik</h1>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className={`bg-white rounded-lg shadow p-4 border-l-4 ${item.border}`}
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Grid Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. BarChart - Mahasiswa per Fakultas */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Jumlah Mahasiswa per Fakultas
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={students}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="faculty" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" name="Mahasiswa" fill="#8884d8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 2. PieChart - Rasio Gender Mahasiswa */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Rasio Gender Mahasiswa
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={genderRatio}
                dataKey="count"
                nameKey="gender"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label
              >
                {genderRatio.map((entry, index) => (
                  <Cell key={`cell-${entry.id ?? index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 3. LineChart - Tren Pendaftaran Mahasiswa */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Tren Pendaftaran Mahasiswa per Tahun
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={registrations}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="total"
                name="Total Pendaftar"
                stroke="#82ca9d"
                strokeWidth={2}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 4. RadarChart - Distribusi Nilai per Jurusan */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Distribusi Nilai Mahasiswa per Jurusan
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={gradeDistribution}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis />
              <Radar name="Nilai A" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
              <Radar name="Nilai B" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.4} />
              <Radar name="Nilai C" dataKey="C" stroke="#ffc658" fill="#ffc658" fillOpacity={0.3} />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 5. AreaChart - Pangkat / Jabatan Fungsional Dosen */}
        <div className="bg-white rounded-lg shadow p-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Distribusi Pangkat / Jabatan Fungsional Dosen
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={lecturerRanks}>
              <defs>
                <linearGradient id="colorLecturer" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="rank" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="count"
                name="Jumlah Dosen"
                stroke="#8884d8"
                fillOpacity={1}
                fill="url(#colorLecturer)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;