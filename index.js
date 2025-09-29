const { Client, GatewayIntentBits, PermissionsBitField } = require("discord.js");

console.log("=== WaveWorld Bot starting... ===");

// Проверка переменной окружения
if (!process.env.TOKEN) {
  console.error("❌ ERROR: TOKEN не найден в Railway Variables!");
  process.exit(1); // сразу выходим
} else {
  console.log("✅ TOKEN загружен из переменных окружения.");
}

// Создаём клиента
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// Когда бот готов
client.once("ready", () => {
  console.log(`✅ Бот запущен как ${client.user.tag}`);
});

// Команды !мьют и !бан
client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;

  const args = message.content.split(" ");
  const command = args.shift().toLowerCase();

  if (command === "!мьют") {
    const member = message.mentions.members.first();
    const time = args[1] || "10m"; // дефолт — 10 минут
    const reason = args.slice(2).join(" ") || "Без причины";

    if (!member) return message.reply("❌ Укажи пользователя для мута!");

    try {
      await member.timeout(parseTime(time), reason);
      message.reply(`🔇 ${member.user.tag} замьючен на ${time}. Причина: ${reason}`);
    } catch (err) {
      console.error(err);
      message.reply("❌ Не удалось замьютить пользователя.");
    }
  }

  if (command === "!бан") {
    const member = message.mentions.members.first();
    const reason = args.slice(1).join(" ") || "Без причины";

    if (!member) return message.reply("❌ Укажи пользователя для бана!");

    try {
      await member.ban({ reason });
      message.reply(`⛔ ${member.user.tag} был забанен. Причина: ${reason}`);
    } catch (err) {
      console.error(err);
      message.reply("❌ Не удалось забанить пользователя.");
    }
  }
});

// Хелпер для времени (10m → 600000 мс)
function parseTime(str) {
  const match = str.match(/(\d+)([smhd])/);
  if (!match) return 600000; // 10 минут по умолчанию
  const value = parseInt(match[1]);
  const unit = match[2];
  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    case "d": return value * 24 * 60 * 60 * 1000;
    default: return 600000;
  }
}

// Запуск бота
client.login(process.env.TOKEN);
