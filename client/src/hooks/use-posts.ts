import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { adminTokenStore } from "@/lib/queryClient";

function authHeaders(): Record<string, string> {
  const token = adminTokenStore.get();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function usePosts(includeUnpublished = false) {
  return useQuery({
    queryKey: [api.posts.list.path, includeUnpublished],
    staleTime: includeUnpublished ? 0 : undefined,
    queryFn: async () => {
      const url = `${api.posts.list.path}${includeUnpublished ? '?includeUnpublished=true' : ''}`;
      const res = await fetch(url, {
        headers: includeUnpublished ? authHeaders() : {},
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json() as Promise<any[]>;
    },
  });
}

export function usePost(id: number) {
  return useQuery({
    queryKey: [api.posts.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.posts.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch post");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.posts.create.path, {
        method: api.posts.create.method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.posts.list.path] });
      toast({ title: "Пост создан", description: "Ваша запись успешно сохранена." });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось создать статью.", variant: "destructive" });
    },
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const url = buildUrl(api.posts.update.path, { id });
      const res = await fetch(url, {
        method: api.posts.update.method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.posts.list.path] });
      toast({ title: "Пост обновлён", description: "Изменения успешно сохранены." });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось обновить статью.", variant: "destructive" });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.posts.delete.path, { id });
      const res = await fetch(url, {
        method: api.posts.delete.method,
        headers: authHeaders(),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete post");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.posts.list.path] });
      toast({ title: "Пост удалён", description: "Запись успешно удалена." });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось удалить статью.", variant: "destructive" });
    },
  });
}
