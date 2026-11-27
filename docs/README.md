# Meu Caderno — documentação

App mobile (iOS/Android) de anotações diárias: **uma folha por dia**, login com Google e
reaproveitamento de textos (ex.: palavra motivacional) ao criar a folha do dia.

Este diretório é a fonte da verdade do produto (spec-driven development). Todo
comportamento implementado deve estar descrito aqui; toda mudança relevante deve ser
registrada em [`../CHANGELOG.md`](../CHANGELOG.md).

## Índice

| Documento | Conteúdo |
| --- | --- |
| [`product-spec.md`](./product-spec.md) | Visão, público, escopo, requisitos e critérios de aceite |
| [`ux-spec.md`](./ux-spec.md) | Telas, navegação, estados e regras de interação |
| [`architecture.md`](./architecture.md) | Stack, estrutura de pastas, fluxo de dados e auth |
| [`backend-supabase.md`](./backend-supabase.md) | Modelo de dados, RLS, setup do Supabase e Google OAuth |
| [`monetizacao.md`](./monetizacao.md) | Estratégia de propaganda leve e o que está implementado |
| [`testing.md`](./testing.md) | Testar no iPhone com Expo Go, checklist e troubleshooting |
| [`roadmap.md`](./roadmap.md) | Entregue, próximo e fora do escopo |

## Convenções

- Idioma do produto e da documentação: **pt-BR**.
- Código, nomes de tabelas e commits: **inglês**.
- Status nos documentos: `✅ implementado` · `🚧 em andamento` · `⏳ planejado`.
- Datas sempre no formato local `YYYY-MM-DD` no banco; exibição em pt-BR.
- Toda alteração de comportamento atualiza a spec correspondente **e** o CHANGELOG.
