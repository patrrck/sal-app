# 💸 Sal — Guia Completo de Instalação e Deploy

> App de finanças pessoais com IA via chat • Open Finance via Pluggy • WhatsApp via Twilio

---

## 🗺️ Visão Geral

```
seu-celular (PWA instalado)
     ↕
Next.js app (Vercel - grátis)
     ↕                    ↕
Pluggy API           Claude API
(seus bancos)         (IA Sal)
     ↕
Supabase DB ←→ Twilio WhatsApp
```

---

## 📋 Pré-requisitos

Você vai precisar criar contas gratuitas em 4 serviços:

| Serviço | Para quê | Link |
|---------|----------|------|
| Vercel | Hospedar o app | vercel.com |
| Pluggy | Conectar seus bancos | pluggy.ai |
| Twilio | Bot no WhatsApp | twilio.com |
| Supabase | Banco de dados | supabase.com |

E você já deve ter:
- [x] Conta no GitHub
- [x] Node.js 18+ instalado (`node --version`)
- [x] API Key da Anthropic (console.anthropic.com)

---

## 🚀 PASSO 1 — Clonar e instalar

```bash
# 1. Faça upload desta pasta para o GitHub
# Crie um repositório em github.com/new, depois:

git init
git add .
git commit -m "primeiro commit"
git remote add origin https://github.com/SEU_USUARIO/sal-app.git
git push -u origin main

# 2. Instale as dependências
npm install

# 3. Copie o arquivo de variáveis de ambiente
cp .env.local.example .env.local
```

---

## 🔑 PASSO 2 — Configurar as chaves de API

### 2.1 Anthropic (Claude IA)
1. Acesse: https://console.anthropic.com/settings/keys
2. Clique em "Create Key"
3. Copie e cole no `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

### 2.2 Pluggy (Open Finance)
1. Acesse: https://dashboard.pluggy.ai
2. Crie uma conta (gratuito)
3. Vá em Credenciais → Copie Client ID e Client Secret
4. Cole no `.env.local`:
```
PLUGGY_CLIENT_ID=...
PLUGGY_CLIENT_SECRET=...
```
> ⚠️ No início use o **sandbox** — você testa com dados fake antes de conectar seu banco real.

### 2.3 Twilio (WhatsApp)
1. Acesse: https://console.twilio.com
2. Crie uma conta gratuita (US$15 de crédito grátis)
3. Vá em Messaging → Try it out → Send a WhatsApp Message
4. Siga as instruções para ativar o sandbox
5. Copie Account SID, Auth Token e o número do sandbox:
```
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_NUMBER=+14155238886
```

### 2.4 Supabase (Banco de dados)
1. Acesse: https://supabase.com
2. Crie um projeto (gratuito)
3. Vá em Settings → Database → Connection String → URI
4. Cole no `.env.local`:
```
DATABASE_URL=postgresql://postgres:senha@db.xxx.supabase.co:5432/postgres
```

---

## 🗄️ PASSO 3 — Configurar o banco de dados

```bash
# Cria as tabelas no Supabase
npx prisma migrate dev --name init

# Gera o client do Prisma
npx prisma generate
```

---

## 💻 PASSO 4 — Testar localmente

```bash
npm run dev
```

Abra http://localhost:3000 no celular (mesmo WiFi) ou use:
```bash
# Para acessar do celular na mesma rede:
# Substitua pelo IP do seu computador:
# http://192.168.x.x:3000
```

O chat com IA já deve funcionar se a chave da Anthropic estiver correta!

---

## 🌐 PASSO 5 — Deploy na Vercel (colocar online)

```bash
# Instale a CLI da Vercel
npm i -g vercel

# Faça o deploy
vercel

# Siga as instruções, depois configure as variáveis de ambiente:
vercel env add ANTHROPIC_API_KEY
vercel env add PLUGGY_CLIENT_ID
vercel env add PLUGGY_CLIENT_SECRET
vercel env add TWILIO_ACCOUNT_SID
vercel env add TWILIO_AUTH_TOKEN
vercel env add TWILIO_WHATSAPP_NUMBER
vercel env add DATABASE_URL

# Redeploy com as variáveis
vercel --prod
```

Sua URL será algo como: `https://sal-app-xxx.vercel.app`

---

## 📱 PASSO 6 — Instalar como PWA no iPhone

1. Abra o app no Safari do iPhone
2. Toque no ícone de **Compartilhar** (caixa com seta pra cima)
3. Role e toque em **"Adicionar à Tela de Início"**
4. Toque em **"Adicionar"**

O app aparece na sua tela início como um app nativo! 📱

---

## 🤖 PASSO 7 — Configurar o WhatsApp

1. No painel do Twilio, vá em: Messaging → Settings → WhatsApp Sandbox Settings
2. Em "WHEN A MESSAGE COMES IN", cole:
   ```
   https://seu-app.vercel.app/api/whatsapp
   ```
3. Salve

Agora envie "join [seu-código-sandbox]" para o número do Twilio no WhatsApp.
Pronto! Você pode conversar com o Sal pelo WhatsApp 🎉

---

## 🏦 PASSO 8 — Conectar seu banco real (Pluggy)

> ⚠️ Primeiro teste com o sandbox (dados fake) antes de conectar o banco real.

Para conectar seu banco real, o Pluggy precisa que você **aceite os termos** na dashboard deles.
É gratuito para uso pessoal. Depois é só trocar para o ambiente de produção nas credenciais.

---

## 📁 Estrutura do projeto

```
sal-app/
├── app/
│   ├── page.tsx              ← Interface principal (todo o front)
│   ├── layout.tsx            ← Layout com PWA meta tags
│   ├── globals.css           ← CSS global mínimo
│   └── api/
│       ├── chat/route.ts     ← IA (Claude) — chat in-app
│       ├── pluggy/route.ts   ← Open Finance (seus bancos)
│       └── whatsapp/route.ts ← Bot WhatsApp (Twilio)
├── prisma/
│   └── schema.prisma         ← Estrutura do banco de dados
├── public/
│   └── manifest.json         ← Config PWA (instalação no celular)
├── .env.local.example        ← Template das variáveis de ambiente
└── package.json
```

---

## 🛠️ Próximos passos (após MVP funcionar)

- [ ] Trocar dados mock pelos dados reais do Pluggy
- [ ] Adicionar tela de configuração para conectar banco
- [ ] Implementar categorização automática com IA
- [ ] Adicionar alertas proativos (cron job)
- [ ] Relatório semanal automático no WhatsApp

---

## ❓ Problemas comuns

**"Cannot find module @anthropic-ai/sdk"**
```bash
npm install
```

**"PrismaClientInitializationError"**
- Verifique se o DATABASE_URL está correto no .env.local
- Rode `npx prisma migrate dev` novamente

**WhatsApp não responde**
- Verifique se a URL do webhook está correta no Twilio
- Cheque os logs em: vercel logs

**Pluggy retorna 401**
- Verifique se CLIENT_ID e CLIENT_SECRET estão corretos
- Certifique-se de usar as credenciais do ambiente certo (sandbox vs produção)

---

## 💡 Dicas

- Use `vercel logs --follow` para debugar em produção
- O sandbox do Pluggy tem bancos fictícios para testar sem conectar o real
- O sandbox do Twilio só envia para números que fizeram o join
- O Supabase tem um painel visual para ver os dados do banco em tempo real

---

*Feito com ❤️ — um app só seu, para gastar conscientemente.*
