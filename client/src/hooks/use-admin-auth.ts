import { useState, useCallback } from "react";
import { adminTokenStore } from "@/lib/queryClient";

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => !!adminTokenStore.get()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (token: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (res.ok) {
        adminTokenStore.set(token);
        setIsAuthenticated(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? "Неверный токен доступа");
      }
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    adminTokenStore.clear();
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, isLoading, error, login, logout };
}
