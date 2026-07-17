import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, adminTokenStore } from "@/lib/queryClient";
import { z } from "zod";

type InsertBooking = z.infer<typeof api.bookings.create.input>;

function authHeaders(): Record<string, string> {
  const token = adminTokenStore.get();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function useBookings(enabled = true) {
  return useQuery<z.infer<typeof api.bookings.list.responses[200]>>({
    queryKey: [api.bookings.list.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.list.path, {
        headers: authHeaders(),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return res.json();
    },
    enabled,
    staleTime: 0,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertBooking) => {
      const res = await fetch(api.bookings.create.path, {
        method: api.bookings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Ошибка при отправке заявки");
        }
        throw new Error("Ошибка при отправке заявки");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/available"] });
      toast({
        title: "Заявка принята 🤍",
        description: "Спасибо, что доверились. Марина свяжется с вами в течение 24 часов.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Не удалось отправить заявку",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bookings.delete.path, { id });
      const res = await fetch(url, {
        method: api.bookings.delete.method,
        headers: authHeaders(),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Не удалось удалить запись");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      toast({ description: "Запись удалена" });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "pending" | "confirmed" | "rejected" | "completed" | "cancelled" }) => {
      const url = buildUrl(api.bookings.update.path, { id });
      const res = await fetch(url, {
        method: api.bookings.update.method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Не удалось обновить статус");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      toast({ description: "Статус обновлён" });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });
}
