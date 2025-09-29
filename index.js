const { Client, GatewayIntentBits } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.once("ready", () => {
  console.log(`✅ Бот запущен как ${client.user.tag}`);
});

// Функция для парсинга времени (например 10m, 1h)
function parseDuration(str) {
  if (!str) return null;
  const m = str.match(/^(\d+)([smhd])$/);
  if (!m) return null;
  const num = Number(m[1]);
  const unit = m[2];
  if (unit === "s") return num * 1000;
  if (unit === "m") return num * 60 * 1000;
  if (unit === "h") return num * 60 * 60 * 1000;
  if (unit === "d") return num * 24 * 60 * 60 * 1000;
  return null;
}

const PREFIX = "!";

client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;

  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const cmd = args.shift().toLowerCase();
  const member = message.member;

  if (!member) return;

  if (cmd === "мьют") {
    const mention = message.mentions.members.first();
    if (!mention) return message.reply("❌ Укажи пользователя через @");

    if (!member.permissions.has("ManageRoles") && !member.permissions.has("BanMembers")) {
      return message.reply("У тебя нет прав (нужны Manage Roles / Ban Members).");
    }

    const timeArg = args[args.length - 1];
    const durationMs = parseDuration(timeArg);
    const reason = durationMs ? args.slice(0, -1).join(" ") : args.join(" ") || "Без причины";

    try {
      const mutedRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === "muted");
      if (!mutedRole) return message.reply("⚠️ Роль Muted не найдена на сервере.");

      await mention.roles.add(mutedRole, `Muted by ${message.author.tag}: ${reason}`);
      await message.channel.send(`🔇 ${mention} замьючен. Причина: ${reason}`);

      if (durationMs) {
        setTimeout(async () => {
          try {
            if (mention.roles.cache.has(mutedRole.id)) {
              await mention.roles.remove(mutedRole, "Mute expired");
              await message.channel.send(`✅ ${mention} — мут снят (время истекло).`);
            }
          } catch (err) {
            console.error("Ошибка при снятии мута:", err);
          }
        }, durationMs);
      }
    } catch (err) {
      console.error(err);
      message.reply("⚠️ Не удалось выдать роль. Проверь права бота и порядок ролей.");
    }
  }

  if (cmd === "бан") {
    const mention = message.mentions.members.first();
    if (!mention) return message.reply("❌ Укажи пользователя через @");

    if (!member.permissions.has("BanMembers")) {
      return message.reply("У тебя нет права Ban Members.");
    }

    const reason = args.join(" ") || "Без причины";

    try {
      await mention.ban({ days: 0, reason });
      await message.channel.send(`⛔ ${mention.user.tag} забанен. Причина: ${reason}`);
    } catch (err) {
      console.error(err);
      message.reply("⚠️ Не удалось забанить пользователя. Проверь права бота и порядок ролей.");
    }
  }
});

client.login(process.env.TOKEN);
