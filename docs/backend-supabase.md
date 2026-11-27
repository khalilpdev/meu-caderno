# Backend — Supabase

**Status:** ✅ schema e RLS prontos · ⏳ projeto/credenciais do usuário

Arquivo executável: [`../supabase/migrations/20261127000000_init.sql`](../supabase/migrations/20261127000000_init.sql).

## 1. Modelo de dados

### `public.pages` — uma folha por dia

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `user_id` | `uuid` | FK `auth.users`, default `auth.uid()`, cascade |
| `page_date` | `date` | data local do dia |
| `content` | `text` | default `''` |
| `created_at` / `updated_at` | `timestamptz` | `now()`; `updated_at` via trigger |

- `unique (user_id, page_date)` — garante uma folha por dia.
- Índice `(user_id, page_date desc)` para histórico.

### `public.templates` — textos reutilizáveis

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `user_id` | `uuid` | FK `auth.users`, default `auth.uid()`, cascade |
| `title` | `text` | obrigatório |
| `content` | `text` | obrigatório |
| `is_daily` | `boolean` | default `false` |
| `created_at` / `updated_at` | `timestamptz` | `now()` / trigger |

- Índice único parcial `(user_id) where is_daily` — no máximo **um** texto do dia.
- Ao marcar um novo modelo como diário, a API desmarca os demais antes do update
  (o índice é a garantia final).

## 2. Segurança (RLS)

Ambas as tabelas têm RLS habilitado com policies de `select`, `insert`, `update` e
`delete` condicionadas a `auth.uid() = user_id`. O `user_id` tem `default auth.uid()`,
então o cliente não precisa (e não deve) enviá-lo.

## 3. Passo a passo de setup

1. Crie um projeto em <https://supabase.com/dashboard>.
2. **SQL Editor** → cole e execute o conteúdo de
   `supabase/migrations/20261127000000_init.sql`.
3. **Authentication → Providers → Google**:
   - Crie credenciais OAuth no Google Cloud Console (tipo *Web application*).
   - Authorized redirect URI do Google:
     `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
   - Preencha Client ID e Client Secret no Supabase e ative o provider.
4. **Authentication → URL Configuration → Redirect URLs**, adicione:
   - `exp://**` (Expo Go, desenvolvimento)
   - `meucaderno://**` (build de desenvolvimento/produção)
   - em builds EAS, a URL universal do projeto se aplicável.
5. Copie `.env.example` para `.env` e preencha:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
   ```
6. Reinicie o Expo (`npx expo start --clear`).

> A chave `anon`/publishable é pública por design; a proteção real vem das policies RLS.
> Nunca use a `service_role` no app.

## 4. Consultas usadas pelo app

```sql
-- folha de um dia
select * from pages where user_id = auth.uid() and page_date = $1;

-- criação idempotente (com texto do modelo diário, se existir)
insert into pages (user_id, page_date, content)
values (auth.uid(), $1, $2)
on conflict (user_id, page_date) do nothing;

-- texto do dia
select * from templates where user_id = auth.uid() and is_daily limit 1;

-- histórico
select * from pages order by page_date desc limit 200;
```

## 5. Manutenção

- Novas migrations: criar arquivo `supabase/migrations/<timestamp>_<nome>.sql` e
  documentar aqui.
- Se o schema mudar, atualize `src/types.ts` e esta spec.
- Backup/exportação: recurso nativo do dashboard; exportação pelo app está no roadmap.
