import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/lib/api";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Error 4xx (validasi, akses ditolak, tidak ditemukan) tidak akan
        // berubah bila diulang; hanya ulangi error jaringan/server.
        retry: (failureCount, error) => {
          if (isApiError(error) && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: { retry: false },
    },
  });
}
