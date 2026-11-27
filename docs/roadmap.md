# Roadmap

## ✅ v0.1.0 — MVP (27/11/2026)

- Login Google via Supabase.
- Folha por dia com criação automática e texto do dia.
- Editor com autosave, navegação por data e contagem de palavras.
- Histórico com busca.
- Modelos reutilizáveis (CRUD + modelo diário).
- “Reaproveitar” folha anterior e “Salvar como modelo”.
- Ajustes com perfil e logout.
- Specs em `docs/`, migration SQL e `.env.example`.
- Tema “papel de caderno” e abas inferiores.

## 🚧 Próximo (v0.2)

- Identidade visual definitiva: ícone do app, splash screen e assets Android adaptativos.
- Testes unitários para datas e regra de modelo diário.
- Pull-to-refresh e sincronização ao voltar do background.
- Empty states e skeletons refinados.
- Notificação/lembrete diário opcional (expo-notifications; dev build).
- Exportar folha como texto/compartilhar.
- Calendário para pular para uma data específica.

## ⏳ Futuro

- Modo offline-first (cache local + fila de sincronização).
- Busca full-text no Postgres (`tsvector`) em vez de filtro no cliente.
- Monetização leve: card de patrocínio editorial (Fase 1, ver `monetizacao.md`).
- Compra “sem anúncios” (RevenueCat).
- Banner AdMob em development build.
- Múltiplos cadernos/temas.
- Áudio para texto / anexos (repensar escopo).

## Fora do escopo

- Rede social, feed público, comentários.
- Edição colaborativa em tempo real.
- Versão web completa.
