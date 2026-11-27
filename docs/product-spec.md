# Product Spec — Meu Caderno

**Status:** ✅ MVP implementado (v0.1.0)
**Nome do app:** Meu Caderno
**Slug:** `meu-caderno` · **Scheme:** `meucaderno`

## 1. Visão

Um caderno digital simples, com cara de papel: **cada dia é uma folha**. O usuário abre o
app, encontra a folha de hoje já criada e escreve. Folhas antigas continuam acessíveis
para leitura e navegação. Textos recorrentes (uma palavra motivacional, uma lista de
intenções, um versículo) podem ser configurados para aparecer automaticamente em toda
nova folha — ou reaproveitados manualmente de qualquer folha anterior.

> “Notion, mas bem mais simples: só o caderno.”

## 2. Público e jobs-to-be-done

- Pessoas que gostam de diário, journaling ou gratidão diária.
- Quem quer registrar uma palavra/frase do dia sem decidir onde escrever.
- Quem quer continuar uma anotação de ontem sem copiar e colar.

## 3. Escopo do MVP

### 3.1 Autenticação
- ✅ Login exclusivamente com Google (Supabase OAuth).
- ✅ Sessão persistida no dispositivo (AsyncStorage) e renovada automaticamente.
- ✅ Logout na tela de Ajustes.
- ✅ Sem cadastro por e-mail/senha — reduz atrito e escopo.

### 3.2 Folhas diárias
- ✅ Uma folha por usuário por dia (`user_id + page_date` únicos).
- ✅ A folha do dia é criada no **primeiro acesso do dia**. Ao navegar para outra data
  ainda sem folha, ela também é criada vazia (ou com o texto do dia, se configurado).
- ✅ Navegação entre dias (anterior/próximo) e atalho “Hoje”.
- ✅ Histórico de folhas com busca por texto, agrupado por data.
- ✅ Edição com salvamento automático (debounce) e indicador de status.
- ✅ Texto simples (sem rich text no MVP).
- ✅ Contagem de palavras.

### 3.3 Reaproveitamento de texto
- ✅ **Texto do dia (automático):** um modelo marcado como “texto do dia” é copiado para
  toda folha criada enquanto estiver ativo.
- ✅ **Reaproveitar manualmente:** escolher uma folha anterior e inserir o conteúdo dela
  na folha atual (anexado ao final, com separador).
- ✅ **Salvar folha como modelo:** transforma o conteúdo atual em modelo reutilizável.
- ✅ CRUD de modelos (criar, editar, excluir, marcar/desmarcar como texto do dia).

### 3.4 Monetização (leve) — ⏳ spec futura
- ⏳ Nada implementado no MVP. Ver [`monetizacao.md`](./monetizacao.md).
- ⏳ Fase 1: card de patrocínio editorial apenas em telas de apoio.
- ⏳ Fase 2: banner AdMob nativo (exige development build).
- ✅ Regra de produto já definida: **nunca** anúncio sobre o editor/folha.

### 3.5 Fora do escopo do MVP
- Rich text, imagens, anexos, tags.
- Compartilhamento/exportação de folhas.
- Colaboração, múltiplos cadernos.
- Notificações/lembretes diários.
- Funcionamento offline completo (o app exige conexão para carregar/salvar).

## 4. Requisitos e critérios de aceite

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| R1 | Login Google | Após autenticar, o usuário cai na folha de hoje; sessão sobrevive ao fechar o app |
| R2 | Folha do dia | Ao abrir o app em um novo dia, existe exatamente uma folha com a data local de hoje |
| R3 | Texto automático | Se houver modelo diário ativo, a folha recém-criada já contém o texto do modelo |
| R4 | Navegação | É possível ir para o dia anterior/próximo e voltar para hoje |
| R5 | Autosave | Edições são persistidas sem botão salvar; status exibido (salvando/salvo) |
| R6 | Reaproveitar | É possível escolher uma folha anterior e trazer o texto para a folha atual |
| R7 | Modelos | É possível criar/editar/excluir modelos e marcar no máximo um como diário |
| R8 | Privacidade | Cada usuário só acessa as próprias folhas e modelos (RLS) |
| R9 | Propaganda | Nenhum anúncio no MVP; quando existir, nunca no editor (spec futura) |
| R10 | Setup claro | Sem credenciais Supabase, o app explica o que configurar em vez de quebrar |

## 5. Regras de negócio

1. **Data local do dispositivo** define a folha do dia (não UTC).
2. Só pode existir **um** modelo com `is_daily = true` por usuário (índice parcial no banco).
3. O texto automático é aplicado apenas na **criação** da folha; editar o modelo depois
   não altera folhas existentes.
4. Reaproveitar conteúdo **anexa** ao texto atual (não sobrescreve) — evita perda de dados.
5. Excluir um modelo não afeta folhas que já o copiaram.
6. Limite de tamanho do conteúdo: 50.000 caracteres (validação de UI; banco é `text`).

## 6. Métricas de sucesso (pós-MVP)

- % de usuários que escrevem algo no dia 2 após o cadastro (retenção D2).
- Folhas criadas por usuário/semana.
- Uso do “texto do dia” e do “reaproveitar”.
- CTR do patrocínio sem aumento de desinstalação.
