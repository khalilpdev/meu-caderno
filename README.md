# Meu Caderno

Um caderno digital para iPhone e Android: **uma folha por dia**, login com Google e
textos que se repetem automaticamente (palavra motivacional, intenção, gratidão…).

> **Projeto pessoal em evolução.** Nasceu como um teste de desenvolvimento com Expo e
> acabou virando um app de verdade para uso próprio. O MVP está funcional, mas ainda há
> muito espaço para melhorar — ideias, sugestões e pull requests são bem-vindas.
>
> Repositório: <https://github.com/khalilpdev/meu-caderno>

## O que já funciona

- Login com Google (Supabase OAuth) e sessão persistente.
- Folha do dia criada automaticamente, com o “texto do dia” quando configurado.
- Navegação por dia, histórico com busca e edição com salvamento automático.
- Modelos reutilizáveis e ação “Reaproveitar” o conteúdo de qualquer folha anterior.
- Tema de papel de caderno, em pt-BR.

## Rodar

```bash
npm install
# copie .env.example para .env e preencha URL e anon key do Supabase
npx expo start
```

Abra no **Expo Go** (Android/iOS). Sem o `.env`, o app abre e mostra as instruções de
setup — ele não quebra.

### Configurar Supabase + Google

1. Crie um projeto no [Supabase](https://supabase.com/dashboard).
2. Rode `supabase/migrations/20261127000000_init.sql` no **SQL Editor**.
3. Ative o provider **Google** em Authentication → Providers e cadastre o redirect URI do
   Supabase no Google Cloud.
4. Adicione `exp://**` e `meucaderno://**` em Authentication → URL Configuration →
   Redirect URLs.

Passo a passo detalhado: [`docs/backend-supabase.md`](docs/backend-supabase.md).

## Testar no iPhone (Expo Go)

Sem Mac e sem Xcode:

1. Instale o **Expo Go** na App Store e conecte o iPhone na **mesma Wi-Fi** do PC.
2. No PC:
   ```bash
   cd meu-caderno
   npx expo start
   ```
3. Abra a **Câmera** do iPhone, aponte para o QR Code e toque para abrir no Expo Go.
4. Se a rede bloquear a conexão direta, use `npx expo start --tunnel`.
5. Para o login Google funcionar, as Redirect URLs do Supabase precisam incluir
   `exp://**` (além de `meucaderno://**`).

Passo a passo completo, checklist de teste e solução de problemas:
[`docs/testing.md`](docs/testing.md).

## Scripts

| Comando | Função |
| --- | --- |
| `npm start` | Inicia o Expo |
| `npm run android` / `npm run ios` | Abre no emulador/simulador |
| `npm run typecheck` | TypeScript strict |
| `npm run lint` | ESLint (expo config) |

## Estrutura

```
src/app/        rotas Expo Router (login, abas Caderno/Folhas/Modelos/Ajustes)
src/components  editor, papel, modais e UI
src/hooks       dados (TanStack Query)
src/lib         Supabase, datas, tema
src/providers   sessão e autenticação
supabase/       migrations SQL
docs/           specs do produto (fonte da verdade)
```

## Documentação

- [Índice das specs](docs/README.md)
- [Produto](docs/product-spec.md) · [UX](docs/ux-spec.md) · [Arquitetura](docs/architecture.md)
- [Backend](docs/backend-supabase.md) · [Monetização (futuro)](docs/monetizacao.md) · [Roadmap](docs/roadmap.md)
- [Changelog](CHANGELOG.md)
