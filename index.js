const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
});

const MUTED_ROLE_ID = 'ID_РОЛИ_MUTED'; // Вставь сюда ID роли Muted
const PREFIX = '!';

client.once('ready', () => {
  console.log(`Bot ready as ${client.user.tag}`);
});

function parseDuration(str) {
  if (!str) return null;
  const m = str.match(/^(\d+)([smhd])$/);
  if (!m) return null;
  const num = Number(m[1]);
  const unit = m[2];
  if (unit === 's') return num * 1000;
  if (unit === 'm') return num * 60 * 1000;
  if (unit === 'h') return num * 60 * 60 * 1000;
  if (unit === 'd') return num * 24 * 60 * 60 * 1000;
  return null;
}

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  if (!message.content.startsWith(PREFIX)) return;
  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const cmd = args.shift().toLowerCase();
  const member = message.member;

  if (!member) return;

  if (cmd === 'мьют') {
    const mention = message.mentions.members.first();
    if (!mention) return message.reply('Укажи пользователя через @');

    if (!member.permissions.has('ManageRoles') && !member.permissions.has('BanMembers')) {
      return message.reply('У тебя нет прав (нужны Manage Roles / Ban Members).');
    }

    const timeArg = args[args.length - 1];
    const durationMs = parseDuration(timeArg);
    const reason = durationMs ? args.slice(0, -1).join(' ') : args.join(' ') || 'Без причины';

    try {
      await mention.roles.add(MUTED_ROLE_ID, `Muted by ${message.author.tag}: ${reason}`);
      await message.channel.send({
        embeds: [{
          title: '🔇 Пользователь замучен',
          description: `<@${mention.id}> получил мут.`,
          fields: [
            { name: 'Причина', value: reason, inline: true },
            { name: 'Длительность', value: durationMs ? timeArg : 'Не указана', inline: true }
          ],
          color: 0xffa500
        }]
      });

      if (durationMs) {
        setTimeout(async () => {
          try {
            if (mention.roles.cache.has(MUTED_ROLE_ID)) {
              await mention.roles.remove(MUTED_ROLE_ID, 'Mute expired');
              await message.channel.send(`<@${mention.id}> — мут снят (время истекло).`);
            }
          } catch (e) {
            console.error('Ошибка при снятии мута:', e);
          }
        }, durationMs);
      }
    } catch (err) {
      console.error(err);
      message.reply('Не удалось выдать роль. Проверь права бота и порядок ролей.');
    }
  }

  if (cmd === 'бан') {
    const mention = message.mentions.members.first();
    if (!mention) return message.reply('Укажи пользователя через @');

    if (!member.permissions.has('BanMembers')) {
      return message.reply('У тебя нет права Ban Members.');
    }

    const reason = args.join(' ') || 'Без причины';
    try {
      await mention.ban({ days: 0, reason });
      await message.channel.send({
        embeds: [{
          title: '⛔ Пользователь забанен',
          description: `<@${mention.id}> был забанен.`,
          fields: [{ name: 'Причина', value: reason, inline: true }],
          color: 0xff0000
        }]
      });
    } catch (err) {
      console.error(err);
      message.reply('Не удалось забанить пользователя. Проверь права бота и порядок ролей.');
    }
  }
