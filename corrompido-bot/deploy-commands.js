/**
 * Deploy Slash Commands para o Discord
 * Rode: node deploy-commands.js
 */

require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID; // Opcional: deploy só no servidor de teste

if (!TOKEN || !CLIENT_ID) {
    console.error('❌ DISCORD_TOKEN e CLIENT_ID são obrigatórios no .env');
    process.exit(1);
}

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
        console.log(`📦 Preparando: /${command.data.name}`);
    }
}

const rest = new REST({ version: '10' }).setToken(TOKEN);

async function deploy() {
    try {
        console.log(`\n🚀 Iniciando deploy de ${commands.length} comandos...`);

        let result;
        if (GUILD_ID) {
            // Deploy para um servidor específico (rápido, instantâneo)
            console.log(`📍 Deploy no servidor: ${GUILD_ID}`);
            result = await rest.put(
                Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
                { body: commands }
            );
        } else {
            // Deploy global (pode demorar até 1 hora para propagar)
            console.log('🌍 Deploy global (pode demorar até 1h)');
            result = await rest.put(
                Routes.applicationCommands(CLIENT_ID),
                { body: commands }
            );
        }

        console.log(`\n✅ Deploy concluído! ${result.length} comandos registrados:`);
        result.forEach(cmd => console.log(`   /${cmd.name} - ${cmd.description}`));

    } catch (error) {
        console.error('❌ Erro no deploy:', error);
    }
}

deploy();