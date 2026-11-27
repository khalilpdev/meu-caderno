# Testar no iPhone (Expo Go)

**Status:** ✅ instruções válidas para Windows + iPhone · SDK 58

Testar no iPhone **não exige Mac nem Xcode**: o Expo Go carrega o app pelo Wi-Fi.

## 1. Pré-requisitos

- iPhone com **Expo Go** instalado (App Store).
- PC e iPhone na **mesma rede Wi-Fi**.
- Node.js instalado no PC (`node -v`).
- Projeto configurado: `.env` com `EXPO_PUBLIC_SUPABASE_URL` e
  `EXPO_PUBLIC_SUPABASE_ANON_KEY` (veja `backend-supabase.md`).

O app desenvolve mesmo sem `.env`, mas a tela de login mostrará as instruções de setup em
vez de abrir o Google.

## 2. Configurar o Supabase

1. Crie o projeto em <https://supabase.com/dashboard>.
2. **SQL Editor** → execute `supabase/migrations/20261127000000_init.sql`.
3. **Authentication → Providers → Google**:
   - OAuth Client do tipo *Web application* no Google Cloud Console.
   - Authorized redirect URI:
     `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
   - Preencha Client ID e Client Secret no Supabase e ative o provider.
4. **Authentication → URL Configuration → Redirect URLs**, adicione:
   ```
   exp://**
   meucaderno://**
   ```
   `exp://**` é essencial para o login dentro do Expo Go; o host muda entre LAN e tunnel.
5. Crie o `.env` na raiz do projeto:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
   ```
6. Sempre que alterar o `.env`, reinicie com `npx expo start --clear`.

## 3. Iniciar e abrir no iPhone

```bash
cd meu-caderno
npx expo start
```

1. O terminal exibe um **QR Code**.
2. No iPhone, abra o app **Câmera** e aponte para o QR.
3. Toque na notificação para abrir no **Expo Go**.

Se o Windows perguntar sobre firewall, permita o acesso em **redes privadas**. O Expo
mostra no terminal o endereço LAN usado (algo como `exp://192.168.x.x:8081`).

### Redes restritas (Wi-Fi corporativa, com isolamento de clientes)

Use o túnel:

```bash
npx expo start --tunnel
```

Na primeira vez o Expo instala o `@expo/ngrok`. O túnel funciona fora da rede local, mas é
mais lento. O redirect `exp://**` no Supabase continua valendo.

## 4. Testar o login Google

1. Toque em **Continuar com Google**.
2. Escolha a conta na aba segura do Safari.
3. O navegador deve fechar e voltar ao Expo Go já autenticado.

Se voltar deslogado, revise as Redirect URLs do Supabase e o callback cadastrado no Google
Cloud (`https://<PROJECT_REF>.supabase.co/auth/v1/callback`).

## 5. Checklist do MVP

- [ ] Login Google; fechar e reabrir o app mantém a sessão.
- [ ] A folha de hoje é criada automaticamente.
- [ ] Digitar mostra “Salvando…” e depois “Salvo”.
- [ ] Setas anterior/próximo e botão **Hoje** funcionam.
- [ ] Criar modelo em **Modelos** e marcar como **Texto do dia**.
- [ ] Abrir outro dia e ver o texto do dia replicado na folha nova.
- [ ] **Reaproveitar** anexa o conteúdo de uma folha anterior.
- [ ] **Salvar como modelo** cria um modelo a partir da folha atual.
- [ ] **Folhas** busca e abre pelo histórico.
- [ ] **Ajustes** mostra perfil e o logout funciona.
- [ ] Ajustes → “Texto do dia” reflete o modelo ativo.

## 6. Problemas comuns

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| QR abre mas não conecta | Redes diferentes, VPN ou firewall | Mesma Wi-Fi, VPN desligada, liberar Node no firewall |
| “Unable to connect” | Isolamento de clientes na rede | `npx expo start --tunnel` |
| `.env` ignorado | Bundle em cache | Ctrl+C e `npx expo start --clear` |
| Login Google com erro de redirect | URL não permitida | Adicionar `exp://**` no Supabase |
| Login volta mas sem sessão | Redirect URI do Google errado | Conferir `/auth/v1/callback` no Google Cloud |
| Tela “Falta configurar o Supabase” | `.env` ausente/vazio | Criar `.env` e reiniciar |
| Erro ao abrir folha | Migration não executada | Rodar o SQL no Supabase |
| Página em branco | Cache do Metro | `npx expo start --clear` |

## 7. Limites do Expo Go

- O login usa o esquema `exp://`. O esquema definitivo `meucaderno://` só vale em
  development build/produção.
- Módulos nativos fora do Expo Go (ex.: AdMob) não carregam — por isso a monetização está
  especificada apenas para uma fase futura.
- Para gerar um app instalável no iPhone sem Mac, use **EAS Build** com uma conta Apple
  Developer.
