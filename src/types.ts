export type Page = {
  id: string;
  user_id: string;
  page_date: string; // YYYY-MM-DD (local)
  content: string;
  created_at: string;
  updated_at: string;
};

export type Template = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  is_daily: boolean;
  created_at: string;
  updated_at: string;
};

export type PageDraft = Pick<Page, 'id' | 'page_date' | 'content'>;
