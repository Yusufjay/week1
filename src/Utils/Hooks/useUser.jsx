import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllUsers, updateUser } from "@/Utils/Apis/UserApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

// Ambil semua user
export const useUsers = () =>
  useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
    select: (res) => res?.data ?? [],
  });

// Update role & permission user
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toastSuccess("Role & Permission berhasil diperbarui!");
    },
    onError: () => toastError("Gagal memperbarui user."),
  });
};
