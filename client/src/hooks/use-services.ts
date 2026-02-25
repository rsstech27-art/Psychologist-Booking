import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useServices() {
  return useQuery({
    queryKey: [api.services.list.path],
    queryFn: async () => {
      const res = await fetch(api.services.list.path);
      if (!res.ok) {
        throw new Error("Failed to fetch services");
      }
      const data = await res.json();
      
      const result = api.services.list.responses[200].safeParse(data);
      if (!result.success) {
        console.error("[Zod] services.list validation failed:", result.error.format());
        throw new Error("Invalid data format received from server");
      }
      
      return result.data;
    },
  });
}
