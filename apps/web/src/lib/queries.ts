"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";
import type {
  CreateSessionInput,
  Lesson,
  LessonSummary,
  Paginated,
  TypingSessionRecord,
  UserEntitlements,
} from "./types";

export function useLessons() {
  return useQuery({
    queryKey: ["lessons"],
    queryFn: () => apiFetch<Paginated<LessonSummary>>("/lessons?limit=100"),
  });
}

export function useLesson(slug: string | null) {
  return useQuery({
    queryKey: ["lessons", slug],
    queryFn: () => apiFetch<Lesson>(`/lessons/${slug as string}`),
    enabled: slug !== null,
  });
}

export function useMySessions(limit = 10) {
  return useQuery({
    queryKey: ["sessions", "me", limit],
    queryFn: () => apiFetch<Paginated<TypingSessionRecord>>(`/sessions/me?limit=${limit}`),
  });
}

export function useSubmitSession() {
  return useMutation({
    mutationFn: (input: CreateSessionInput) =>
      apiFetch<TypingSessionRecord>("/sessions", {
        method: "POST",
        body: JSON.stringify(input),
      }),
  });
}

export function useEntitlements() {
  return useQuery({
    queryKey: ["entitlements", "me"],
    queryFn: () => apiFetch<UserEntitlements>("/entitlements/me"),
  });
}
