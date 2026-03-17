import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { InsertJournal } from "@shared/schema";

// 🔥 SINGLE SOURCE OF TRUTH
const JOURNAL_KEY = [api.journals.list.path];

export function useJournals() {
  return useQuery({
    queryKey: JOURNAL_KEY,
    queryFn: async () => {
      const res = await fetch(api.journals.list.path, {
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to fetch journals");

      return api.journals.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateJournal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (journalData: InsertJournal) => {
      const res = await fetch(api.journals.create.path, {
        method: api.journals.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(journalData),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create journal");
      }

      return api.journals.create.responses[201].parse(data);
    },

    // 🔥 MAIN FIX HERE
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: JOURNAL_KEY });
    },
  });
}