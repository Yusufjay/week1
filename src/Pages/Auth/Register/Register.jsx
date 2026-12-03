import { Navigate, useNavigate } from "react-router-dom";

import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Auth/Components/Button";
import Link from "@/Pages/Auth/Components/Link";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";

import { register } from "@/Utils/Apis/AuthApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { user } = useAuthStateContext();

  // Jika sudah login, tidak perlu registrasi
  if (user) return <Navigate to="/admin" />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    const email = e.target.email.value.trim();
    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (!name || !email || !password) {
      toastError("Semua field wajib diisi");
      return;
    }
    if (password.length < 6) {
      toastError("Password minimal 6 karakter");
      return;
    }
    if (password !== confirmPassword) {
      toastError("Konfirmasi password tidak sama");
      return;
    }

    try {
      await register({ name, email, password });
      toastSuccess("Registrasi berhasil! Silakan login.");
      navigate("/");
    } catch (err) {
      toastError(err.message || "Registrasi gagal");
    }
  };

  return (
    <Card className="max-w-md">
      <Heading as="h2">Daftar Akun</Heading>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="name">Nama Lengkap</Label>
          <Input type="text" name="name" placeholder="Masukkan nama lengkap" required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input type="email" name="email" placeholder="Masukkan email" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input type="password" name="password" placeholder="Minimal 6 karakter" required />
        </div>
        <div>
          <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
          <Input type="password" name="confirmPassword" placeholder="Ulangi password" required />
        </div>
        <Button type="submit" className="w-full">Daftar</Button>
      </Form>
      <p className="text-sm text-center text-gray-600 mt-4">
        Sudah punya akun? <Link href="/">Login</Link>
      </p>
    </Card>
  );
};

export default Register;
