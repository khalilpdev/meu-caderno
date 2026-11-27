# Changelog

Todas as mudanças relevantes do Meu Caderno. Formato inspirado em
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versionamento semântico.

## [Não lançado]

### Adicionado
- Guia `docs/testing.md` para testar no iPhone via Expo Go (LAN, túnel, Supabase/Google,
  checklist e troubleshooting) e seção correspondente no README.
- Publicação no repositório próprio <https://github.com/khalilpdev/meu-caderno>, com nota
  no README de que é um projeto pessoal em evolução e aberto a melhorias.

### Planejado
- Testes unitários de datas e modelo diário.
- Calendário para escolher uma data específica.
- Exportação/compartilhamento de folhas.
- Monetização leve (ver `docs/monetizacao.md`).

## [0.1.0] — 2026-11-27

### Adicionado
- Projeto Expo SDK 58 + TypeScript (strict) com Expo Router em `src/app`.
- Specs iniciais em `docs/` (produto, UX, arquitetura, backend, monetização, roadmap).
- Tema “papel de caderno”: cores, tipografia serifada, linhas de papel e abas inferiores.
- Login com Google via Supabase OAuth (fluxo implícito), sessão persistida com
  AsyncStorage e logout.
- Tela de login com aviso de setup quando o `.env` do Supabase não está configurado.
- Folha diária criada automaticamente no primeiro acesso do dia, usando a data local.
- Navegação por dia (anterior/próximo) e atalho “Hoje”.
- Editor multiline com autosave (debounce de 800 ms), flush ao sair, status de salvamento
  e contagem de palavras.
- Histórico de folhas com busca e agrupamento por mês.
- Modelos reutilizáveis: CRUD completo e “texto do dia” (no máximo um ativo).
- Ação “Reaproveitar” folha anterior (anexa o texto à folha atual).
- Ação “Salvar como modelo” a partir do conteúdo da folha.
- Tela de Ajustes com perfil Google, resumo do texto do dia, versão e logout.
- Migration SQL com tabelas `pages` e `templates`, índices, trigger de `updated_at`,
  RLS por usuário e grants.
- `.env.example` e documentação de setup do Supabase/Google OAuth.
- README do projeto, ESLint configurado (`eslint.config.js`) e scripts `typecheck`/`lint`.
- Bundle Android validado com `expo export` (TypeScript strict e lint sem erros).

### Notas
- Monetização ficou **fora do código** nesta versão; apenas especificada como fase futura.
- Requer conexão com a internet (offline-first está no roadmap).
