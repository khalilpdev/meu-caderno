# UX Spec — Meu Caderno

**Status:** ✅ implementado

## 1. Princípios

1. **Abrir e escrever.** Nenhum passo entre abrir o app e digitar.
2. **Cara de papel, não de dashboard.** Fundo creme, tipografia serifada nos títulos,
   linhas de caderno, cantos suaves.
3. **Silêncio visual.** Sem métricas, streaks agressivos, badges vermelhos ou pop-ups.
4. **Uma ação primária por tela.**
5. **Anúncio nunca interrompe a escrita.**

## 2. Identidade visual

| Token | Valor |
| --- | --- |
| Papel | `#FAF6EC` |
| Papel elevado | `#FFFDF7` |
| Tinta | `#2B2721` |
| Tinta secundária | `#6F675B` |
| Linha do papel | `#E7DFCE` |
| Acréscimo (terracota) | `#B4552D` |
| Sucesso | `#3F6B4A` |

- Títulos: serifa do sistema (`Georgia` no iOS, `serif` no Android).
- Corpo: fonte do sistema, 17 px, entrelinha 28–30 px.
- Ícones: Ionicons.

## 3. Navegação

Abas inferiores (`Tabs` do Expo Router):

| Aba | Rota | Função |
| --- | --- | --- |
| **Caderno** | `/(tabs)/` | Folha do dia / dia selecionado e editor |
| **Folhas** | `/(tabs)/folhas` | Histórico com busca |
| **Modelos** | `/(tabs)/modelos` | Textos reutilizáveis e texto do dia |
| **Ajustes** | `/(tabs)/ajustes` | Perfil, sair, sobre e patrocínio |

Fluxo de autenticação: `login` → (sessão) → abas. Rota `auth-callback` existe como
fallback de deep link.

## 4. Telas

### 4.1 Login (`/login`)
- Marca “Meu Caderno” + tagline “Uma folha por dia.”
- Botão único: **Continuar com Google**.
- Erros de OAuth exibidos em texto curto e amigável.
- Se as variáveis do Supabase não estiverem configuradas: card explicativo com os passos
  (não abre o navegador).

### 4.2 Caderno (folha)
- Cabeçalho: marca pequena, dia da semana + data por extenso (ex.: “sexta-feira, 27 de
  novembro”), rótulo relativo (Hoje/Ontem/Amanhã).
- Controles: seta anterior, “Hoje” (quando fora de hoje), seta próximo.
- Bloco de papel com linhas; `TextInput` multiline ocupando o bloco.
- Rodapé do bloco: contagem de palavras · status (“Salvando…”, “Salvo”, “Erro ao salvar”).
- Ações: **Reaproveitar** (abre seletor de folhas) e **Salvar como modelo**.
- Estados: carregando (skeleton discreto), erro (mensagem + tentar novamente), vazio
  (placeholder “Escreva algo sobre hoje…”).

### 4.3 Seletor “Reaproveitar”
- Modal em folha inferior com busca e lista das últimas 60 folhas (exceto a atual).
- Cada item: data, rótulo relativo e prévia de 2 linhas.
- Toque insere o conteúdo no fim da folha atual com separador `\n\n———\n\n`.
- Rodapé: “Cancelar”.

### 4.4 Salvar como modelo
- Modal com nome do modelo (padrão: “Modelo de 27/11”) e prévia do conteúdo.
- Confirmação cria o modelo (não marca como diário automaticamente).

### 4.5 Folhas (histórico)
- Busca por conteúdo ou data.
- Lista agrupada por mês; item com dia, data, rótulo e prévia.
- Toque abre a folha correspondente na aba Caderno.
- Estado vazio: “Nenhuma folha por aqui ainda.”

### 4.6 Modelos
- Explicação curta: “Um modelo é um texto que pode virar o começo das suas folhas.”
- Lista de modelos; o modelo diário tem selo **Texto do dia** e destaque.
- Ações por item: editar, excluir, marcar/desmarcar como texto do dia.
- Botão **Novo modelo**.
- Formulário: título (obrigatório), conteúdo (obrigatório), switch “usar em toda nova
  folha”.
- O formulário avisa que só um modelo pode ser diário; marcar outro desativa o anterior.

### 4.7 Ajustes
- Cartão de perfil: avatar (Google) ou iniciais, nome, e-mail.
- Seção “Texto do dia”: atalho para Modelos e resumo do modelo ativo.
- Seção “Sobre”: versão, tipo de conta e nota de privacidade (sem link externo no MVP).
- Botão **Sair**.
- Sem anúncios no MVP; o card de patrocínio é spec futura (`monetizacao.md`).

## 5. Microinterações

- Autosave silencioso: 800 ms após a última digitação; flush ao trocar de dia/sair da tela.
- Sem confirmação para trocar de dia (tudo já está salvo).
- Excluir modelo pede confirmação.
- Toasts são inline (status no rodapé do papel), não overlays.

## 6. Acessibilidade

- Contraste mínimo AA nos textos principais.
- `accessibilityLabel` em botões de ícone (anterior/próximo/hoje).
- Áreas de toque ≥ 44×44.
- Respeito ao tamanho de fonte do sistema nos textos de leitura; o editor usa tamanho
  fixo confortável (17/30) para manter as linhas alinhadas.
