# Arquitetura — Meu Caderno

**Status:** ✅ implementado (v0.1.0)

## 1. Stack

| Camada | Escolha | Motivo |
| --- | --- | --- |
| Runtime | Expo SDK 58 / React Native 0.88 / React 19 | Build iOS+Android, Expo Go para testes |
| Linguagem | TypeScript (strict) | Segurança e refactor |
| Navegação | Expo Router (file-based, `src/app`) | Rotas tipadas, deep links de OAuth |
| UI | React Native puro + tema próprio | Sem dependência de kit visual |
| Estado servidor | TanStack Query v5 | Cache, retry, invalidação |
| Auth/DB | Supabase (Postgres + Auth + RLS) | Google OAuth pronto, sem backend próprio |
| Sessão local | AsyncStorage | Persistência da sessão |
| Datas | date-fns + `Intl` pt-BR | Formatação e aritmética de dias |

## 2. Estrutura de pastas

```
src/
  app/                      # rotas (Expo Router)
    _layout.tsx             # providers + gate de autenticação
    login.tsx
    auth-callback.tsx       # fallback de deep link
    (tabs)/
      _layout.tsx           # abas inferiores
      index.tsx             # editor da folha
      folhas.tsx            # histórico
      modelos.tsx           # modelos
      ajustes.tsx           # perfil/sobre/patrocínio
  components/               # UI reutilizável (paper, modais, cards)
  hooks/                    # hooks de dados (React Query)
  lib/
    supabase.ts             # client + flag de configuração
    api.ts                  # consultas e mutações do domínio
    authUrl.ts              # parsing do redirect OAuth
    dates.ts                # chaves de data locais
    theme.ts                # tokens de design
  providers/
    AuthProvider.tsx        # sessão, login Google, logout
  types.ts                  # tipos do domínio
supabase/
  migrations/               # SQL versionado (rodar no SQL Editor)
docs/                       # specs do produto
```

## 3. Fluxo de autenticação

Fluxo **OAuth implícito** do Supabase (compatível com Expo Go, sem client IDs no app):

1. `supabase.auth.signInWithOAuth({ provider: 'google', skipBrowserRedirect: true })`
   devolve a URL de autorização.
2. `WebBrowser.openAuthSessionAsync(url, redirectTo)`, com
   `redirectTo = Linking.createURL('/auth-callback')`
   (em Expo Go: `exp://<host>/--/auth-callback`).
3. O Supabase redireciona para o app com `access_token` e `refresh_token` no fragmento.
4. O app chama `supabase.auth.setSession({ access_token, refresh_token })`.
5. `AuthProvider` escuta `onAuthStateChange`, atualiza a sessão e o `AuthGate` redireciona.

Notas:
- `detectSessionInUrl: false` (não há URL de browser no RN) e `autoRefreshToken: true`.
- O redirect precisa estar em **Redirect URLs** do Supabase (ver backend).
- Se o app for aberto pelo deep link (fallback), `auth-callback.tsx` processa a URL.
- Alternativa futura: PKCE com `expo-crypto`/polyfill, mantendo a mesma API de auth.

## 4. Fluxo de dados

```
UI (screens)
  └── hooks/usePages, useTemplates (TanStack Query)
        └── lib/supabase (PostgREST + RLS)
              └── Postgres: pages, templates
```

- **Query keys** incluem `userId` para isolar cache entre contas.
- **Criação da folha do dia** (`ensurePage`): busca a folha; se não existir, busca o
  modelo diário, insere com `on conflict (user_id, page_date) do nothing` e relê.
  Isso torna a criação idempotente em concorrência (dois acessos simultâneos).
- **Autosave** é `debounce` de 800 ms com flush em unmount/troca de data. Erros mantêm o
  texto local e exibem estado “Erro ao salvar”.
- **Reaproveitar** usa a lista de folhas já em cache; não cria cópia, apenas anexa texto.
- No logout, `queryClient.clear()` para evitar vazamento de dados entre contas. As query
  keys também incluem o `userId`, então uma nova conta nunca lê cache da anterior.

## 5. Data local

`toDateKey(date)` formata `YYYY-MM-DD` usando ano/mês/dia **locais** (sem `toISOString`,
que converteria para UTC e poderia cair no dia errado). A aritmética usa `date-fns`
(`addDays`) sobre um `Date` ao meio-dia local, evitando horário de verão.

## 6. Configuração e ambiente

Variáveis `EXPO_PUBLIC_*` (arquivo `.env`, veja `.env.example`):

| Variável | Obrigatória | Uso |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | sim | URL do projeto Supabase |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | sim | Chave pública (anon/publishable) |

As variáveis de patrocínio ficam para a fase futura descrita em `monetizacao.md` e não
são lidas pelo código atual.

Sem as duas primeiras, `supabaseConfigured = false`: o app abre, mas a tela de login
mostra instruções de setup em vez de tentar autenticar.

## 7. Decisões e trade-offs

| Decisão | Trade-off |
| --- | --- |
| Sem backend próprio | Dependência do Supabase; ganho enorme em velocidade |
| Texto puro | Sem formatação rica; mantém o MVP simples |
| Folha criada no cliente | Simples; exige RLS correta e upsert idempotente |
| OAuth implícito | Fluxo legado, porém o mais simples no Expo Go |
| Sem offline-first | Requer internet; cache do React Query suaviza navegação |
| Anúncio fora do editor | Menor receita potencial, muito menos atrito |

## 8. Qualidade

- `npx tsc --noEmit` para typecheck (`npm run typecheck`).
- `npx expo lint` para lint (`npm run lint`, config `eslint.config.js`).
- `npx expo-doctor` para diagnosticar versões nativas.
- `npx expo export --platform android` valida o bundle completo do Metro.
- Testes automatizados: ⏳ planejado (datas e regra de modelo diário são os primeiros alvos).
