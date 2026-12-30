/**
 * Corrompido Bot - Operação Código Fonte
 * Bot independente para a campanha Benegados
 */

require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

// ========== CONFIG ==========
const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID; // Opcional: para deploy rápido em 1 servidor

if (!TOKEN) {
    console.error('❌ DISCORD_TOKEN não encontrado no .env');
    process.exit(1);
}
if (!CLIENT_ID) {
    console.error('❌ CLIENT_ID não encontrado no .env');
    process.exit(1);
}

// ========== CLIENT ==========
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.commands = new Collection();

// ========== LOAD COMMANDS ==========
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        console.log(`📦 Comando carregado: /${command.data.name}`);
    } else {
        console.warn(`⚠️ Comando ignorado (formato inválido): ${file}`);
    }
}

// ========== LOAD EVENTS ==========
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
    console.log(`📡 Evento carregado: ${event.name}`);
}

// ========== INTERACTION HANDLER ==========
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
        console.warn(`⚠️ Comando não encontrado: ${interaction.commandName}`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(`❌ Erro no comando /${interaction.commandName}:`, error);
        const errorMsg = 'Houve um erro ao executar este comando.';
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: errorMsg, ephemeral: true });
        } else {
            await interaction.reply({ content: errorMsg, ephemeral: true });
        }
    }
});

// ========== ERROR HANDLING ==========
client.on('error', error => {
    console.error('❌ Erro no cliente Discord:', error);
});

process.on('unhandledRejection', error => {
    console.error('❌ Unhandled Rejection:', error);
});

// ========== LOGIN ==========
client.login(TOKEN)
    .then(() => console.log('🔐 Login realizado com sucesso'))
    .catch(err => {
        console.error('❌ Falha no login:', err);
        process.exit(1);
    });