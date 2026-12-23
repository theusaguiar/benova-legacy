# Operação: CÓDIGO FONTE

**Campanha única — Duração estimada: 2h15min a 4h**  
Criado para o grupo Benegados — Contexto: Benova Legacy (GitHub Pages)

---

## 🎯 SINOPSE

Renan Corrompido não foi derrotado — apenas **fragmentado**. Seu código-fonte foi espalhado em "backups legados" da Benova. Ele está se recompilando sozinho. Os Benegados têm uma noite para encontrar os fragmentos, recombinar a assinatura original e sobrescrever o vilão.

> _"Vocês apagaram o binário. Mas o fonte... o fonte continua no repositório."_  
> — commit f0e1d2c3b4a5

---

## 📋 ESTRUTURA DO REPOSITÓRIO

```
benova-legacy/
├── index.html          # Página principal - terminal com git log
├── app.js              # JS para renderizar commits interativamente
├── style.css           # Estética cyberpunk/terminal
├── commits.json        # Lista de commits (12, 1 órfão)
├── fragmento_1.txt     # Fragmento 1 - assinatura GPG
├── tags.html           # Página de tags anotadas
├── assinatura.gpg      # Página de verificação GPG
├── conciliacao_legado.csv # Planilha de conciliação
├── discord_hook.txt    # Texto do hook inicial
├── discord_rollback_final.txt # Cutscene final
└── keys/
    ├── key_A_corrompido.asc
    ├── key_B_benova.asc
    └── key_C_renan_original.asc
```

---

## 🔧 PASSO A PASSO PARA IMPLEMENTAÇÃO

### 1. GitHub Pages

1. Crie um novo repositório (ou branch `legacy`):
```bash
git init benova-legacy
cd benova-legacy
# Ou no GitHub: criar repo e clone
git clone https://github.com/benegados/benova-legacy.git
```

2. Copie todos os arquivos do diretório `benova-legacy/` para o repositório.

3. Ative GitHub Pages:
   - Settings → Pages
   - Source: `main` branch (ou `gh-pages`) / pasta `/docs` ou raiz
   - URL será algo como: `https://benegados.github.io/benova-legacy/`

4. Commit e push:
```bash
git add .
git commit -m "feat: Operação Código Fonte - campanha completa"
git push origin main
```

---

### 2. Planilha Excel (conciliação)

**Opção A - Usando o CSV (mais rápido):**
```bash
# Clone o repo e converta
python3 -c "import pandas as pd; pd.read_csv('conciliacao_legado.csv', sep=';').to_excel('conciliacao_legado.xlsx', index=False)"
```

**Opção B - Criar manualmente no Excel/Google Sheets:**

| Linha | Descrição | Original | Corrompida | Diferença | Status |
|-------|-----------|----------|------------|-----------|--------|
| 4 | Estorno BV-404 | 2718.28 | 0.00 | 2718.28 | ⚠️ ALTERADO |
| 5 | Taxa gateway (oculta) | 0.00 | 1414.21 | 1414.21 | ⚠️ ALTERADO |
| 6 | Ajuste manual "renan" | 0.00 | 3141.59 | 3141.59 | ⚠️ ALTERADO |

**Total das diferenças absolutas:** `2718.28 + 1414.21 + 3141.59 = 7274.08`

Compartilhe via link ou anexe no Discord após a Etapa 1.

---

### 3. Bot Benegados - Comandos `/stash`

Adicione ao seu bot (exemplo em discord.js):

```javascript
// comando /stash list
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    
    if (interaction.commandName === 'stash') {
        const subcmd = interaction.options.getSubcommand();
        if (subcmd === 'list') {
            await interaction.reply({
                embeds: [{
                    title: '🗂️ STASHES ENCONTRADOS NO SISTEMA LEGADO',
                    description: 'Comandos disponíveis: `/stash show <id>`',
                    color: 0x00ff41,
                    fields: [
                        { name: 'stash@{0}', value: 'WIP: refactor checkout', inline: true },
                        { name: 'stash@{1}', value: 'backup: config produção', inline: true },
                        { name: 'stash@{2}', value: '🔑 FRAGMENTO_3 // `git stash show -p stash@{2}`', inline: false },
                        { name: 'stash@{3}', value: 'temp: debug webhook', inline: true }
                    ]
                }]
            });
        }
        if (subcmd === 'show') {
            const id = interaction.options.getString('id');
            if (id === 'stash@{2}') {
                await interaction.reply({
                    embeds: [{
                        title: 'stash@{2} — FRAGMENTO_3/5',
                        description: `\`\`\`diff\n+ FRAGMENTO_3/5\n+ -----BEGIN ORIGINAL SIGNATURE-----\n+ MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n+ -----END ORIGINAL SIGNATURE-----\n+ DICA: "A assinatura do Renan original está em /assinatura.gpg. Mas qual das 3 chaves valida?"\n\`\`\``,
                        color: 0xff00ff,
                        footer: { text: 'Use o hash para o ROLLBACK final' }
                    }],
                    ephemeral: true // Só visível para quem usou o comando
                });
            }
        }
    }
});
```

**Comando `/stash list`** — `git stash list` mockado  
**Comando `/stash show <id>`** — retorna fragmento condicionalmente

---

### 4. Listener para ROLLBACK

Adicione ao bot para detectar a senha final:

```javascript
client.on('messageCreate', async (message) => {
    if (message.channel.name !== 'rollbacks') return; // Apenas no canal correto
    if (message.author.bot) return; // Ignora bots
    
    const match = message.content.match(/(ROLLBACK:)([a-f0-9]{40,})/i);
    if (match) {
        const hash = match[2];
        await message.channel.send({
            embeds: [{
                title: '✅ ROLLBACK AUTORIZADO',
                description: 'Sistema SOUZA restaurado. Processando...',
                color: 0x00ff41,
                fields: [
                    { name: 'Hash recebido', value: hash.substring(0, 20) + '...', inline: true },
                    { name: 'Fragmentos validados', value: '5/5', inline: true }
                ],
                footer: { text: 'Renan Original restaurado com sucesso' }
            }]
        });
        
        // Mensagem de cutscene final
        await message.channel.send({
            embeds: [{
                title: '🎉 CAMPANHA CONCLUÍDA',
                description: 'Parabéns, Benegados! Vocês recuperaram o sistema.',
                color: 0xff8800
            }]
        });
    }
});
```

---

## ⏱️ FLUXO DE JOGOS

| Tempo | Etapa | Local | Merenda |
|-------|-------|---------|
| 0-5min | Hook | #alertas | Embed + áudio + links |
| 5-30min | Etapa 1 | GitHub Pages | Procurar commit órfão |
| 30-60min | Etapa 2 | Discord (link Excel) | Identificar 3 diferenças |
| 60-80min | Etapa 3 | Bot | `/stash show stash@{2}` |
| 80-100min | Etapa 4 | GitHub Pages | Verificar GPG |
| 100-115min | Etapa 5 | Discord #rollbacks | Postar ROLLBACK:<hash> |
| 115-125min | Fim | Discord | Cutscene + recompensas |

---

## 🔑 GABARITO COMPLETO

| Etapa | Resposta | Como chegar |
|-------|----------|-------------|
| 1 | `f0e1d2c3b4a5` (hash órfão) + `/fragmento_1.txt` | Commit sem parent no commit órfão |
| 2 | `7274.08` | Soma de |2718.28| + |1414.21| + |3141.59| |
| 3 | Fragmento 3 via `/stash show stash@{2}` | Comando do bot |
| 4 | Chave C (`key_C_renan_original.asc`) | Verificação GPG - chave que assina fragmento_1 |
| 5 | `ROLLBACK:a3f2e1d4b5c6f7e8d9a0b1c2d3e4f5a6b7c8d9e0` | Tag `v0.0.1-original` |

---

## 🆘 DICAS DE EMERGÊNCIA

**Etapa 1 travada:**  
`"O commit órfão não tem pai. Procure a tag 'orphan' ou o hash que não aparece na árvore."`

**Etapa 2 travada:**  
`"Três linhas mudaram. Duas são números famosos (e ≈ 2.718, π ≈ 3.141). Some os absolutos."`

**Etapa 3 travada:**  
`"O bot tem stashes escondidos. Tente `/stash list`. Procure pelo ícone 🔑."`

**Etapa 4 travada:**  
`"Três chaves. Só uma valida a assinatura. Teste todas com `gpg --verify`."`

**Etapa 5 travada:**  
`"A tag v0.0.1-original tem o hash final. Acesse /tags.html e procure a tag NÃO ENVIADA PARA REMOTE."`

---

## 🎨 RECURSOS VISUAIS

Para a imagem do "Renan Original" (versão não-corrompida):

**Prompt Midjourney (não oficial):**
```
A photo-realistic portrait of a man in his 30s, same facial features as Renan, wearing a Benova t-shirt, casual clothes, holding a coffee mug, looking relieved and happy with a slight smile, clean modern office background, natural lighting, cinematic, 8k --ar 3:4 --v 5
```

---

## 📅 PRÓXIMOS PASSOS PARA VOCÊ

1. ✅ **Este documento** está pronto para você ler
2. 🔄 **Passo 2** (a seguir) — clique em cada arquivo ou use a lista abaixo

---

## 📂 ARQUIVOS DISPONÍVEIS

*Clique nos cards para ver/contornar os arquivos*

---

## ✨ CRÉDITOS

Campanha criada para o grupo **Benegados**.  
Baseado nos universos, personagens e referências históricas da Benova.  
Não reproduz dados reais de clientes, funcionários ou situações corporativas.