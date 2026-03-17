import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import type { User, InsertUser } from "@shared/schema";

// Store auth state in a special query key
export const AUTH_KEY = ["current-user"];

export function useAuth() {
  return useQuery<User | null>({
    queryKey: AUTH_KEY,
    queryFn: () => null, // Default to null, updated by mutations
    staleTime: Infinity,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: z.infer<typeof api.auth.login.input>) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
        credentials: "include",
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to login");
      }
      return api.auth.login.responses[200].parse(data);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_KEY, user);
    },
  });
}

export function useSignup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userData: InsertUser) => {
      const res = await fetch(api.auth.signup.path, {
        method: api.auth.signup.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
        credentials: "include",
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to signup");
      }
      return api.auth.signup.responses[201].parse(data);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_KEY, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.setQueryData(AUTH_KEY, null);
  };
}
