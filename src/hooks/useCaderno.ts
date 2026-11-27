import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTemplate,
  deleteTemplate,
  ensurePage,
  listPages,
  listTemplates,
  setDailyTemplate,
  unsetDailyTemplate,
  updateTemplate,
  type TemplateInput,
} from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';

export const queryKeys = {
  page: (userId: string | undefined, dateKey: string) => ['page', userId, dateKey] as const,
  pages: (userId: string | undefined) => ['pages', userId] as const,
  templates: (userId: string | undefined) => ['templates', userId] as const,
};

export function usePage(dateKey: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.page(user?.id, dateKey),
    queryFn: () => ensurePage(dateKey),
    enabled: Boolean(user),
    staleTime: 30_000,
    retry: 1,
  });
}

export function usePagesList() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.pages(user?.id),
    queryFn: listPages,
    enabled: Boolean(user),
    staleTime: 60_000,
  });
}

export function useTemplates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.templates(user?.id),
    queryFn: listTemplates,
    enabled: Boolean(user),
    staleTime: 30_000,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (input: TemplateInput) => createTemplate(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates(user?.id) });
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TemplateInput }) =>
      updateTemplate(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates(user?.id) });
    },
  });
}

export function useSetDailyTemplate() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: ({ id, daily }: { id: string; daily: boolean }) =>
      daily ? setDailyTemplate(id) : unsetDailyTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates(user?.id) });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (id: string) => deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates(user?.id) });
    },
  });
}
