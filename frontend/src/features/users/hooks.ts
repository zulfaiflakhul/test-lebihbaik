"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { divisionKeys } from "@/features/divisions/hooks";
import { borrowerKeys } from "@/features/loans/keys";
import { userApi, type UserListQuery } from "./api";
import { userKeys } from "./keys";
import type { UserPayload } from "./types";

export function useUsers(query: UserListQuery, divisionId?: string) {
  return useQuery({
    queryKey: userKeys.list(query, divisionId),
    queryFn: () =>
      divisionId ? userApi.listByDivision(divisionId, query) : userApi.list(query),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: userKeys.all }),
      // users_count di daftar divisi ikut berubah.
      queryClient.invalidateQueries({ queryKey: divisionKeys.all }),
      queryClient.invalidateQueries({ queryKey: borrowerKeys.all }),
    ]);
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (payload: UserPayload) => userApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<UserPayload> }) =>
      userApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: string) => userApi.remove(id),
    onSuccess: invalidate,
  });
}
