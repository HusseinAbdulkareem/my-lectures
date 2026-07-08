import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAxios } from "@/lib/axios";

export function getUsersQuery(axios) {
  return {
    queryKey: ["users"],
    queryFn: async () => {
      try {
        const { data } = await axios.get("/users");
        return data;
      } catch (error) {
        console.error(error);
        return [];
      }
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  };
}

export function createUserMutation(axios) {
  return async (user) => {
    const { data } = await axios.post("/users", user);
    return data;
  };
}

export function updateUserMutation(axios) {
  return async ({ id, ...user }) => {
    const { data } = await axios.put(`/users/${id}`, user);
    return data;
  };
}

export function deleteUserMutation(axios) {
  return async (id) => {
    const { data } = await axios.delete(`/users/${id}`);
    return data;
  };
}

export function useUsers() {
  const axios = useAxios();
  const queryClient = useQueryClient();

  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: users = [] } = useQuery(getUsersQuery(axios));

  const createMutation = useMutation({
    mutationFn: createUserMutation(axios),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const removeMutation = useMutation({
    mutationFn: deleteUserMutation(axios),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const addUser = (user) => {
    createMutation.mutate(user);
    setShowAddModal(false);
  };

  const confirmDelete = (user) => setDeleteTarget(user);
  const cancelDelete = () => setDeleteTarget(null);

  const deleteUser = () => {
    if (!deleteTarget) return;
    removeMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  return {
    users,
    showAddModal,
    setShowAddModal,
    addUser,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteUser,
  };
}
