require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { creerFacturePDF } = require('./facture');

const TOKEN = process.env.DISCORD_TOKEN;
const PREFIX = process.env.PREFIX || '!';
if (!TOKEN) {
  console.error('Erreur : DISCORD_TOKEN non défini dans .env');
  process.exit(1);
}

const DATA_DIR = path.join(__dirname, 'data');
const INVOICES_DIR = path.join(__dirname, 'invoices');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(INVOICES_DIR)) fs.mkdirSync(INVOICES_DIR);
const CMD_FILE = path.join(DATA_DIR, 'commandes.json');
if (!fs.existsSync(CMD_FILE)) fs.writeFileSync(CMD_FILE, JSON.stringify({ nextId: 1, commandes: [] }, null, 2));

function loadData() {
  return JSON.parse(fs.readFileSync(CMD_FILE));
}
function saveData(data) {
  fs.writeFileSync(CMD_FILE, JSON.stringify(data, null, 2));
}

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

client.once(Events.ClientReady, () => {
  console.log(`LoopingBot prêt — connecté en tant que ${client.user.tag}`);
});

client.on(Events.MessageCreate, async message => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;
  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const cmd = args.shift().toLowerCase();

  if (cmd === 'help') {
    return message.reply({
      content: `Commandes disponibles (préfixe \`${PREFIX}\`):\n`+
        '`!commande <client> <produit>` — créer une commande\n' +
        '`!facture <id>` — générer et envoyer la facture PDF\n' +
        '`!etat <id> <en_attente|payé|livré>` — changer le statut\n' +
        '`!help` — afficher cette aide'
    });
  }

  if (cmd === 'commande') {
    if (args.length < 2) return message.reply('Usage: `!commande <client> <produit>`');
    const clientName = args.shift();
    const produit = args.join(' ');
    const data = loadData();
    const id = data.nextId++;
    const commande = {
      id,
      client: clientName,
      produit,
      statut: 'en_attente',
      createdAt: new Date().toISOString()
    };
    data.commandes.push(commande);
    saveData(data);
    return message.reply(`✅ Commande enregistrée — ID: **${id}** — ${produit} pour **${clientName}**`);
  }

  if (cmd === 'etat') {
    if (args.length < 2) return message.reply('Usage: `!etat <id> <en_attente|payé|livré>`');
    const id = parseInt(args[0], 10);
    const nouveau = args[1];
    const data = loadData();
    const c = data.commandes.find(x => x.id === id);
    if (!c) return message.reply(`❌ Commande ${id} introuvable.`);
    if (!['en_attente','payé','livré'].includes(nouveau)) return message.reply('Statut invalide. Utilise `en_attente`, `payé` ou `livré`.');
    c.statut = nouveau;
    saveData(data);
    return message.reply(`✅ Statut de la commande ${id} mis à jour: **${nouveau}**`);
  }

  if (cmd === 'facture') {
    if (args.length < 1) return message.reply('Usage: `!facture <id>`');
    const id = parseInt(args[0], 10);
    const data = loadData();
    const c = data.commandes.find(x => x.id === id);
    if (!c) return message.reply(`❌ Commande ${id} introuvable.`);
    // Générer une facture PDF
    const numero = String(id).padStart(4, '0');
    const filename = `facture_${numero}_${c.client}.pdf`.replace(/[^a-zA-Z0-9_\.\-]/g, '_');
    const filepath = path.join(INVOICES_DIR, filename);
    try {
      await creerFacturePDF({
        chemin: filepath,
        facture: {
          id: numero,
          client: c.client,
          produit: c.produit,
          montant: 'À définir',
          emisPar: 'Looping Services — Facturation Discord',
          date: new Date().toLocaleString('fr-FR')
        }
      });
      await message.reply({ content: `✅ Facture générée pour la commande ${id}`, files: [filepath] });
    } catch (err) {
      console.error('Erreur génération PDF', err);
      message.reply('❌ Erreur lors de la génération de la facture.');
    }
  }
});

client.login(TOKEN);
