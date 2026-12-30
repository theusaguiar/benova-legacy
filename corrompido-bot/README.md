# Corrompido Bot — Operação Código Fonte

Bot Discord independente para a campanha **Operação Código Fonte** do grupo Benegados.

---

## 🚀 Setup Rápido (Local)

### 1. Pré-requisitos
- **Node.js 18+** — `node --version`
- **Conta Discord Developer** — https://discord.com/developers/applications

### 2. Criar o bot no Discord

1. Acesse: https://discord.com/developers/applications
2. **New Application** → Nome: `Corrompido`
3. Aba **Bot** → **Add Bot** → **Yes, do it!**
4. **Copy Token** → **GUARDE** (só aparece uma vez)
5. **Privileged Gateway Intents** → Ative:
   - ✅ **Message Content Intent**
   - ✅ **Server Members Intent**
6. Aba **OAuth2** → **URL Generator**:
   - **Scopes:** `bot` + `applications.commands`
   - **Bot Permissions:**
     - Send Messages
     - Embed Links
     - Use Slash Commands
     - Read Messages/View Channels
     - Manage Channels (opcional, para criar canal #rollbacks)
   - **Copy URL** → Abra no browser → Adicione no servidor dos Benegados
7. Aba **General Information** → **Copy Application ID** → é o `CLIENT_ID`

### 3. Configurar variáveis

```cmd
cd C:\Users\Matheus\Documents\benegados\corrompido-bot
copy .env.example .env
```

Edite o `.env`:
```env
DISCORD_TOKEN=seu_token_copiado_do_portal
CLIENT_ID=seu_application_id_copiado
GUILD_ID=id_do_servidor_benegados_para_deploy_instantaneo
```

> **Dica:** Ative "Developer Mode" no Discord (Configurações > Avançado) → Botão direito no servidor → **Copy ID** → cole no `GUILD_ID`

### 4. Instalar e rodar

```cmd
npm install
node deploy-commands.js   # Registra comandos no Discord
npm start                 # Inicia o bot
```

---

## 🎮 Como jogar

### Comandos do bot:

| Comando | Descrição | Quem pode usar |
|---------|-----------|----------------|
| `/iniciar [canal]` | Posta o alerta inicial da operação | Admins |
| `/rollbacks <canal>` | Configura canal para receber `ROLLBACK:<hash>` | Admins |
| `/stash list` | Lista stashes do sistema legado | Todos |
| `/stash show <id>` | Revela conteúdo do stash (ephemeral) | Todos |
| `/blame [@usuario]` | Atribui "culpa" aleatória (recompensa) | Todos |
| `/sync me [fragmentos]` | Sincroniza fragmentos coletados no site | Todos |
| `/sync force <id>` | Força coleta de fragmento (admin) | Admins |
| `/sync stats` | Estatísticas globais (admin) | Admins |
| `/progress [@usuario]` | Mostra progresso na campanha | Todos |

### Fluxo da campanha:

1. **Organizador** usa `/iniciar` no `#alertas` → Bot posta hook com link do site Vercel
2. **Organizador** usa `/rollbacks #rollbacks` → Configura canal de rollback
3. **Jogadores** acessam site → acham commit órfão (`fragmento_1.html`) → pegam **Fragmento 1** ✅ (auto)
4. **Jogadores** vão em `conciliacao.html` → somam diffs = **7274.08** → **Fragmento 2** ✅ (auto)
5. **Jogadores** usam `/stash show stash@{2}` → bot revela **Fragmento 3** (privado/ephemeral) ✅
6. **Jogadores** vão em `assinatura.gpg` no site → testam 3 chaves GPG → **Chave C** valida → **Fragmento 4** ✅ (auto)
7. **Jogadores** vão em `tags.html` → veem progresso + painel de sync → **Fragmento 5** (hash final) ✅ (requer 1-4)
8. **Jogadores** usam `/sync me 1 2 3 4 5` no Discord (ou copiam comando do site) → sincronizam
9. **Jogadores** postam `ROLLBACK:f0e1d2c3b4a57274.08...` no `#rollbacks`
10. **Bot** valida (hash + 5 fragmentos) → dispara cutscene final → **VITÓRIA!** 🎉

### Novidades:
- **Painel de progresso** em todas as páginas do site (mostra quais fragmentos tem/precisa)
- **Botão "Copiar comando /sync"** no tags.html para sincronizar fácil
- **Comando `/progress`** no Discord para ver progresso sem sair do chat
- **Validação completa**: ROLLBACK só aceito se tiver hash correto + 5 fragmentos coletados
- **Anti-spam**: Cooldown de 1h e max 5 tentativas de ROLLBACK por usuário

---

## 📁 Estrutura do Projeto

```
corrompido-bot/
├── package.json
├── index.js              # Entry point
├── deploy-commands.js    # Registra slash commands
├── .env                  # Suas credenciais (NÃO commit!)
├── .env.example          # Template
├── commands/
│   ├── stash.js          # /stash list, /stash show
│   ├── iniciar.js        # /iniciar
│   ├── rollbacks.js      # /rollbacks
│   └── blame.js          # /blame
├── events/
│   ├── ready.js          # Startup + status
│   └── messageCreate.js  # Listener ROLLBACK:<hash>
└── utils/
    ├── campaignData.js   # Hashes, fragmentos, validação
    └── renanPersonality.js # Frases, embeds, estilo
```

---

## 🔧 Personalização

### Alterar URL do site
Edite `utils/campaignData.js`:
```javascript
const SITE_URL = 'https://sua-url-vercel.vercel.app';
```

### Alterar hash final do ROLLBACK
Edite `utils/campaignData.js`:
```javascript
const FINAL_ROLLBACK_HASH = 'seu_novo_hash_de_40_chars';
```

### Adicionar mais frases do Renan
Edite `utils/renanPersonality.js` → arrays `THREATS`, `TAUNTS`, `IRRITATED_REACTIONS`, `FINAL_DEFEAT`.

---

## 🐛 Troubleshooting

| Problema | Solução |
|----------|---------|
| `DISCORD_TOKEN não encontrado` | Verifique `.env` — token copiado corretamente? |
| `CLIENT_ID não encontrado` | Verifique `.env` — Application ID do portal? |
| Comandos não aparecem | Rode `node deploy-commands.js` — aguarde propagação (global = até 1h, guild = instantâneo) |
| Bot não responde | Verifique intents: Message Content + Server Members ativados? |
| `/stash show` não funciona | Use a opção do autocomplete (stash@{2}) — não digite manual |
| ROLLBACK não detecta | Canal configurado com `/rollbacks`? Hash tem 40+ chars hex? |

---

## 📝 Logs úteis

O bot loga no console:
- Startup sequence do Renan Corrompido
- Comandos carregados
- Eventos registrados
- ROLLBACK executado (quem, quando, hash)

---

## 🚀 Deploy em Produção (24/7 grátis)

### Railway (recomendado)
1. Push pro GitHub
2. https://railway.app → New Project → Deploy from GitHub
3. Add Variables: `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`
4. Deploy automático

### Render
1. https://render.com → New Web Service → Connect GitHub
2. Build: `npm install` | Start: `npm start`
3. Environment Variables → adicione as 3 vars
4. Deploy

---

## ⚖️ Licença

Uso interno — Grupo Benegados. Não redistribua.