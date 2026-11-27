# Monetização — propaganda leve

**Status:** ⏳ spec futura — nada implementado na v0.1.0

## 1. Princípio

O usuário abre o app para escrever. Qualquer anúncio que apareça antes ou durante a
escrita custa retenção. Portanto:

- ❌ Nada de interstitial, vídeo recompensado, pop-up ou anúncio no editor.
- ❌ Nada de banner “flutuante” cobrindo texto.
- ✅ No máximo **um** espaço patrocinado por tela, em telas de apoio.
- ✅ Aparência editorial (card de jornal/caderno), não de ad unit.
- ✅ Fácil de desligar por configuração.

## 2. Estratégia em fases

### Fase 1 — Card de patrocínio (planejado)
- Componente `SponsorCard` exibido somente em **Ajustes**.
- Só aparece se `EXPO_PUBLIC_SPONSOR_LABEL` estiver definido; caso contrário, nada é
  renderizado (sem placeholder).
- Link opcional em `EXPO_PUBLIC_SPONSOR_URL`.
- Serve para patrocínio direto (Pix, parceiro local, afiliado) **sem SDK nativo** — funciona
  no Expo Go.
- Exemplo:
  ```
  EXPO_PUBLIC_SPONSOR_LABEL=Oferecimento: Café da Esquina
  EXPO_PUBLIC_SPONSOR_URL=https://exemplo.com
  ```

### Fase 2 — Banner AdMob (planejado)
- Biblioteca: `react-native-google-mobile-ads` (módulo nativo → **não funciona no Expo
  Go**; exige development build/EAS).
- Formato: banner adaptativo, no rodapé da tela **Modelos** e/ou **Folhas** — nunca no
  Caderno.
- Frequência: no máximo 1 banner visível; sem refresh agressivo.
- Configuração: plugin no `app.json`, IDs por ambiente, `testDeviceIds` em dev.
- Política: seguir diretrizes do AdMob/Apple/Google Play (sem cliques acidentais,
  distância de botões, consentimento UMP onde exigido).
- Feature flag `EXPO_PUBLIC_ADS_ENABLED` para ligar/desligar sem novo código.

### Fase 3 — Sem anúncios (planejado)
- Compra única ou assinatura (“Meu Caderno +”) via RevenueCat/IAP para remover anúncios
  e apoiar o desenvolvimento.
- Preço sugerido: compra única simbólica; assinatura só se houver novos recursos.

## 3. O que evitar

- Anúncios entre folhas durante a navegação (interrompe leitura).
- Banner com auto-refresh em tela de escrita (distração + consumo de bateria).
- Coleta de dados além do necessário; se usar AdMob, revisar consentimento/privacidade.
- Métricas intrusivas no MVP.

## 4. Métricas

- Impressões por sessão (alvo: ≤ 1).
- CTR do card (referência: 0,5–2% em card editorial).
- Impacto em retenção D2/D7 e tempo de escrita.
