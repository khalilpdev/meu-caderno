import { supabase } from '@/lib/supabase';
import type { Page, Template } from '@/types';

function unwrap<T>(value: T | null, error: { message: string } | null): T {
  if (error) throw new Error(error.message);
  if (value === null) throw new Error('Resposta vazia do servidor.');
  return value;
}

export async function fetchPage(dateKey: string): Promise<Page | null> {
  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .eq('page_date', dateKey)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Page | null) ?? null;
}

export async function getDailyTemplate(): Promise<Template | null> {
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .eq('is_daily', true)
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Template | null) ?? null;
}

/**
 * Idempotent "first access of the day": returns the page, creating it with the daily
 * template text when it does not exist yet.
 */
export async function ensurePage(dateKey: string): Promise<Page> {
  const existing = await fetchPage(dateKey);
  if (existing) return existing;

  const template = await getDailyTemplate().catch(() => null);
  const content = template?.content ?? '';

  const { data, error } = await supabase
    .from('pages')
    .insert({ page_date: dateKey, content })
    .select()
    .single();

  if (error) {
    // Another request created the page first (unique user_id + page_date).
    if (error.code === '23505') {
      const raced = await fetchPage(dateKey);
      if (raced) return raced;
    }
    throw new Error(error.message);
  }

  return unwrap(data as Page | null, null);
}

export async function updatePageContent(pageId: string, content: string): Promise<Page> {
  const { data, error } = await supabase
    .from('pages')
    .update({ content })
    .eq('id', pageId)
    .select()
    .single();
  return unwrap(data as Page | null, error);
}

export async function listPages(): Promise<Page[]> {
  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .order('page_date', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return (data as Page[]) ?? [];
}

export async function listTemplates(): Promise<Template[]> {
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .order('is_daily', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Template[]) ?? [];
}

export type TemplateInput = {
  title: string;
  content: string;
  is_daily: boolean;
};

async function unsetOtherDailyTemplates(exceptId?: string) {
  let query = supabase.from('templates').update({ is_daily: false }).eq('is_daily', true);
  if (exceptId) query = query.neq('id', exceptId);
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function createTemplate(input: TemplateInput): Promise<Template> {
  if (input.is_daily) await unsetOtherDailyTemplates();
  const { data, error } = await supabase
    .from('templates')
    .insert(input)
    .select()
    .single();
  return unwrap(data as Template | null, error);
}

export async function updateTemplate(
  templateId: string,
  input: TemplateInput
): Promise<Template> {
  if (input.is_daily) await unsetOtherDailyTemplates(templateId);
  const { data, error } = await supabase
    .from('templates')
    .update(input)
    .eq('id', templateId)
    .select()
    .single();
  return unwrap(data as Template | null, error);
}

export async function setDailyTemplate(templateId: string): Promise<void> {
  await unsetOtherDailyTemplates(templateId);
  const { error } = await supabase
    .from('templates')
    .update({ is_daily: true })
    .eq('id', templateId);
  if (error) throw new Error(error.message);
}

export async function unsetDailyTemplate(templateId: string): Promise<void> {
  const { error } = await supabase
    .from('templates')
    .update({ is_daily: false })
    .eq('id', templateId);
  if (error) throw new Error(error.message);
}

export async function deleteTemplate(templateId: string): Promise<void> {
  const { error } = await supabase.from('templates').delete().eq('id', templateId);
  if (error) throw new Error(error.message);
}
