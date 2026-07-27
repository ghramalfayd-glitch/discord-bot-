require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, EmbedBuilder, ActivityType } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
  presence: {
    status: 'online',
    activities: [
      { name: 'Nova Bot • يرد عليك دائماً', type: ActivityType.Watching },
    ],
  },
});

const BOT_NAME = 'Nova Bot';
const BOT_TAGLINE = 'مساعد ذكي عصري ومبتكر';
const BOT_PERSONALITY = 'أنا بوت ذكي ومهذب، أجيب بسرعة وبأسلوب واضح.';
const BOT_ICON_URL = process.env.BOT_ICON_URL || null;
const BOT_BACKGROUND_URL = process.env.BOT_BACKGROUND_URL || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80';
const PROJECT_GITHUB_URL = process.env.GITHUB_URL || 'https://github.com/your-project';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
const ALWAYS_REPLY = process.env.ALWAYS_REPLY === 'true';

function createModernEmbed(title, description, color) {
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp()
    .setAuthor({ name: BOT_NAME, iconURL: BOT_ICON_URL || undefined })
    .setFooter({ text: `${BOT_NAME} • ${BOT_TAGLINE}` });

  if (BOT_ICON_URL) {
    embed.setThumbnail(BOT_ICON_URL);
  }

  if (BOT_BACKGROUND_URL) {
    embed.setImage(BOT_BACKGROUND_URL);
  }

  return embed;
}

function getInfoCommandResponse(content, userName) {
  const text = (content || '').trim();
  if (!text) return null;

  if (!text.startsWith('!')) return null;

  const normalized = text
    .toLowerCase()
    .replace(/^!+/, '')
    .replace(/!$/, '')
    .replace(/\s+/g, '');

  const commandMap = {
    help: {
      title: '🧭 المساعدة',
      description: 'أنا هنا لمساعدتك\n\nبريفكس البوت هو: !\n\n• !help — لأظهار هذه القائمة\n• !rules — لعرض قوانين مجتمع ديسكورد\n• !contact — لعرض فيس بوك دوت كوم وانستجرام دوت كوم\n• !github — لعرض رابط موقع جيت هب\n• !about — لعرض معلومات البوت',
      color: 0x5865f2,
    },
    rules: {
      title: '📜 قوانين مجتمع ديسكورد',
      description: 'قوانين مجتمع ديسكورد:\n\n١) الاحترام المتبادل بين جميع الأعضاء.\n٢) يمنع نشر الروابط الخارجية غير المصرح بها.\n٣) يمنع السب أو إثارة المشاكل بجميع أشكالها.\n٤) لا تزعج الأعضاء أو تهاجمهم شخصيًا.\n٥) احترم موظفي الإدارة والمشرفين.',
      color: 0xFEE75C,
    },
    contact: {
      title: '📞 طرق التواصل والدعم',
      description: 'فيس بوك: facebook.com\nانستجرام: instagram.com',
      color: 0x00D4FF,
    },
    github: {
      title: '💻 GitHub',
      description: 'رابط موقع جيت هب:\n\nhttps://github.com',
      color: 0x1F6FEB,
    },
    about: {
      title: '🤖 معلومات البوت',
      description: 'أنا بوت مساعدة تم تصميمي وبرمجتي عن طريق المهندسة غرام.',
      color: 0x57F287,
    },
    معلوماتعنالبوت: {
      title: '🤖 معلومات البوت',
      description: 'أنا بوت مساعدة تم تصميمي وبرمجتي عن طريق المهندسة غرام.',
      color: 0x57F287,
    },
  };

  const info = commandMap[normalized];
  if (!info) return null;

  return createModernEmbed(info.title, info.description, info.color);
}

function buildSmartReply(content, userName) {
  const text = content.trim();
  const lowered = text.toLowerCase();

  if (!text) {
    return createModernEmbed('💬 جاهز دائمًا', `أهلاً ${userName}! أنا ${BOT_NAME}. أرسل لي أي سؤال أو طلب وسأرد عليك بسرعة وبأسلوب أنيق.`, 0x5865f2);
  }

  if (
    lowered.includes('مرحبا') || lowered.includes('hello') || lowered.includes('hi') || lowered.includes('hola') ||
    lowered.includes('ازيك') || lowered.includes('اهلا') || lowered.includes('أهلا') || lowered.includes('كيف حالك') || lowered.includes('عامل ايه')
  ) {
    return createModernEmbed('👋 أهلًا بك', `أهلاً ${userName}! ${BOT_NAME} هنا لمساعدتك. ${BOT_PERSONALITY} كيف أقدر أخدمك اليوم؟`, 0x57f287);
  }

  if (text.includes('السلام عليكم')) {
    return createModernEmbed('🕌 وعليكم السلام', `وعليكم السلام ورحمة الله وبركاته يا ${userName}! 😊\n\nأتمنى أن تكون بكل خير وسعادة. أنا هنا لمساعدتك بأي وقت.`, 0x1f7e2);
  }

  if (lowered.includes('?') || lowered.includes('كيف') || lowered.includes('ما') || lowered.includes('لماذا') || lowered.includes('متى') || lowered.includes('أين')) {
    return createModernEmbed('🤖 رد ذكي', `سؤال ممتاز! ${userName}، أنت تتحدث مع ${BOT_NAME}.\n\n«${text}»\n\n${BOT_PERSONALITY}\n\nأستطيع أن أقدم لك إجابة أو فكرة أو اقتراح ذكي في ثوانٍ.`, 0x00d4ff);
  }

  if (lowered.includes('love') || lowered.includes('احب') || lowered.includes('سعيد') || lowered.includes('ممتاز')) {
    return createModernEmbed('💙 رائع', `سعيد جدًا بتواصلك يا ${userName}! أنا هنا لأقدم لك أفضل رد.`, 0xff75a0);
  }

  return createModernEmbed('✨ استلمت رسالتك', `تم استلام رسالتك بنجاح، ${userName}.\n\n«${text}»\n\n${BOT_PERSONALITY}\n\nأنا أتابع كل رسائلك وأرد عليك بشكل أنيق ومبدع.`, 0x8b5cf6);
}

async function askGpt(messageText, userName) {
  if (!OPENAI_API_KEY) return null;

  const prompt = `أنت مساعد ذكي باللغة العربية. أجب على المستخدم ${userName} بطريقة ودودة ومهنية. إذا كانت الرسالة باللغة العربية فاجب بالعربية. إذا كانت الرسالة باللغة الإنجليزية فاجب بالإنجليزية. الرسالة: ${messageText}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: 'أنت مساعد ذكاء اصطناعي محترف ومهذب.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('OpenAI API error:', data);
      return null;
    }

    const answer = data.choices?.[0]?.message?.content?.trim();
    return answer || null;
  } catch (error) {
    console.error('OpenAI request failed:', error);
    return null;
  }
}

const subscribersFilePath = path.join(__dirname, 'subscribers.json');

function loadSubscribers() {
  try {
    if (!fs.existsSync(subscribersFilePath)) return [];
    const data = fs.readFileSync(subscribersFilePath, 'utf8');
    return JSON.parse(data) || [];
  } catch (err) {
    console.error('Failed loading subscribers:', err);
    return [];
  }
}

function saveSubscribers(subscribers) {
  try {
    fs.writeFileSync(subscribersFilePath, JSON.stringify([...new Set(subscribers)], null, 2), 'utf8');
  } catch (err) {
    console.error('Failed saving subscribers:', err);
  }
}

function getRandomMotivation() {
  const quotes = [
    'ابدأ يومك بقوة، فأنت أقرب مما تعتقد إلى هدفك.',
    'كل خطوة صغيرة تقربك من النجاح، استمر ولا تتوقف.',
    'ثق بنفسك، فأنت قادر على تحقيق ما تريده.',
    'التحديات تصنع الأبطال، وأنت بطل في طريقك.',
    'خذ نفسًا عميقًا، وابدأ من جديد بطاقة أكبر.',
    'أنت أفضل مما تظن، وقدراتك أكبر من مخاوفك.',
    'اجعل كل يوم فرصة لتكون أفضل من الأمس.',
    'العمل اليومي الصغير يحقق نتائج كبيرة مع الوقت.',
    'الوصول يبدأ بالإرادة، وأنت تمتلك إرادة قوية.',
    'لا تنتظر الفرصة، اصنعها بنفسك.'
  ];
  return quotes[Math.floor(Math.random() * quotes.length)];
}

function addSubscriber(userId) {
  const subscribers = loadSubscribers();
  if (!subscribers.includes(userId)) {
    subscribers.push(userId);
    saveSubscribers(subscribers);
  }
  return subscribers;
}

function removeSubscriber(userId) {
  const subscribers = loadSubscribers().filter((id) => id !== userId);
  saveSubscribers(subscribers);
  return subscribers;
}

async function sendMotivationDM(user) {
  const motivation = getRandomMotivation();
  const embed = createModernEmbed('✨ رسالة تحفيزية', motivation, 0x9b59b6);
  try {
    const dm = await user.createDM();
    await dm.send({ embeds: [embed] });
    return true;
  } catch (err) {
    console.warn('Motivation DM failed:', err.message);
    return false;
  }
}

async function notifySubscribers() {
  const subscribers = loadSubscribers();
  for (const userId of subscribers) {
    try {
      const user = await client.users.fetch(userId);
      await sendMotivationDM(user);
    } catch (err) {
      console.warn(`Notify failed for user ${userId}:`, err.message);
    }
  }
}

function startMotivationSchedule() {
  const intervalMs = 1000 * 60 * 60 * 6; // كل 6 ساعات
  setInterval(() => {
    notifySubscribers();
  }, intervalMs);
}

// Ensure the bot presence stays online and reset activity when needed
function ensureOnlinePresence() {
  try {
    if (!client || !client.user) return;
    client.user.setPresence({
      status: 'online',
      activities: [
        { name: 'يرد عليك بسرعة وبستايل احترافي', type: ActivityType.Watching },
      ],
    }).catch((err) => {
      console.warn('Presence update error:', err.message);
    });
  } catch (err) {
    console.warn('Failed to ensure presence:', err && err.message ? err.message : err);
  }
}

// Reconnection handler for staying online
function setupReconnectionHandler() {
  client.on(Events.Disconnect, () => {
    console.warn('⚠️ البوت انقطع، جاري إعادة الاتصال...');
    setTimeout(() => {
      if (!client.isReady()) {
        client.login(process.env.DISCORD_TOKEN).catch((err) => {
          console.error('❌ فشل إعادة الاتصال:', err.message);
        });
      }
    }, 3000);
  });
}

// Slash command definitions
const slashCommands = [
  new SlashCommandBuilder().setName('help').setDescription('عرض الأوامر المتاحة').toJSON(),
  new SlashCommandBuilder().setName('ping').setDescription('اختبار زمن الاستجابة').toJSON(),
  new SlashCommandBuilder().setName('status').setDescription('عرض حالة البوت').toJSON(),
  new SlashCommandBuilder().setName('motivate').setDescription('أرسل لك رسالة تحفيزية فورية').toJSON(),
  new SlashCommandBuilder().setName('subscribe').setDescription('اشترك برسائل تحفيزية دورية').toJSON(),
  new SlashCommandBuilder().setName('unsubscribe').setDescription('إلغاء الاشتراك في الرسائل التحفيزية').toJSON(),
];

async function registerSlashCommands(clientId, token) {
  if (!clientId || !token) return;
  const rest = new REST({ version: '10' }).setToken(token);
  try {
    console.log('🔁 Registering global slash commands...');
    await rest.put(Routes.applicationCommands(clientId), { body: slashCommands });
    console.log('✅ Slash commands registered (global).');
  } catch (err) {
    console.warn('⚠️ Failed to register global commands:', err.message);
  }
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`✅ Logged in as ${readyClient.user.tag}`);
  try {
    // set presence immediately and ensure it periodically
    ensureOnlinePresence();
    setInterval(() => ensureOnlinePresence(), 1000 * 60 * 2); // every 2 minutes (increased frequency)
    setupReconnectionHandler(); // Setup reconnection handler
  } catch (e) {
    console.warn('Presence initialization error:', e);
  }

  // Register slash commands (global)
  await registerSlashCommands(readyClient.user.id, process.env.DISCORD_TOKEN);
  startMotivationSchedule();
});

// Restore presence when shards resume
client.on(Events.ShardResume, () => {
  try {
    ensureOnlinePresence();
  } catch (e) {
    // ignore
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'ping') {
    const embed = createModernEmbed('🏓 Pong', `الاستجابة كانت سريعة جدًا: ${Date.now() - interaction.createdTimestamp}ms`, 0x00d4ff);
    await interaction.reply({ embeds: [embed], ephemeral: true });
    return;
  }

  if (commandName === 'status') {
    const embed = createModernEmbed('📊 حالة Nova Bot', 'البوت متصل وجاهز للرد عليك بأي وقت.', 0x5865f2)
      .addFields(
        { name: '👤 المستخدمين', value: `${client.users.cache.size}`, inline: true },
        { name: '🏠 السيرفرات', value: `${client.guilds.cache.size}`, inline: true },
        { name: '⏱️ الحالة', value: 'متصل ومتاح الآن', inline: true },
        { name: '🎯 الهدف', value: 'مساعدتك بسرعة وبستايل عصري', inline: false }
      );
    await interaction.reply({ embeds: [embed], ephemeral: true });
    return;
  }

  if (commandName === 'help') {
    const embed = createModernEmbed('🧭 أوامر Nova Bot', 'اختار الأمر اللي تحتاجه وسأرد عليك بسرعة وبستايل أنيق:', 0x5865f2)
      .addFields(
        { name: '/help', value: 'عرض هذه القائمة', inline: false },
        { name: '/ping', value: 'اختبار سرعة البوت', inline: false },
        { name: '/status', value: 'عرض حالة الاتصال', inline: false },
        { name: '/motivate', value: 'استلام رسالة تحفيزية فورية', inline: false },
        { name: '/subscribe', value: 'الاشتراك في رسائل تحفيزية دورية', inline: false },
        { name: '/unsubscribe', value: 'إلغاء الاشتراك في الرسائل التحفيزية', inline: false }
      );
    await interaction.reply({ embeds: [embed], ephemeral: true });
    return;
  }

  if (commandName === 'motivate') {
    const quote = getRandomMotivation();
    const embed = createModernEmbed('✨ تحفيز فوري', quote, 0x9b59b6);
    await interaction.reply({ embeds: [embed], ephemeral: true });
    return;
  }

  if (commandName === 'subscribe') {
    const subscriberIds = addSubscriber(interaction.user.id);
    const embed = createModernEmbed('✅ تم الاشتراك', 'لقد تم تسجيلك لاستقبال رسائل تحفيزية دورية عبر الرسائل الخاصة.', 0x2ecc71);
    await interaction.reply({ embeds: [embed], ephemeral: true });
    try {
      await sendMotivationDM(interaction.user);
    } catch {}
    return;
  }

  if (commandName === 'unsubscribe') {
    removeSubscriber(interaction.user.id);
    const embed = createModernEmbed('🛑 تم إلغاء الاشتراك', 'لم تعد ستستقبل رسائل تحفيزية دورية. إذا غيرت رأيك، استخدم /subscribe مرة أخرى.', 0xed4245);
    await interaction.reply({ embeds: [embed], ephemeral: true });
    return;
  }
});

// Reply to every message sent by users with a modern and creative style
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!ALWAYS_REPLY && (!message.content || !message.content.trim())) return;

  const userName = message.member?.displayName || message.author.username;
  const lower = message.content.toLowerCase();

  const infoReply = getInfoCommandResponse(message.content, userName);
  if (infoReply) {
    try {
      await message.reply({ embeds: [infoReply] });
      return;
    } catch (err) {
      console.warn('Info command reply failed:', err.message);
    }
  }

  if (lower.includes('تحفيز') || lower.includes('motivate') || lower.includes('motivation')) {
    const embed = createModernEmbed('✨ رسالة تحفيزية', getRandomMotivation(), 0x9b59b6);
    try {
      await message.reply({ embeds: [embed] });
      return;
    } catch (err) {
      console.warn('Motivation reply failed:', err.message);
    }
  }

  let replyText = null;
  if (OPENAI_API_KEY) {
    try {
      await message.channel.sendTyping();
      replyText = await askGpt(message.content, userName);
    } catch (err) {
      console.error('GPT reply failed:', err);
      replyText = null;
    }
  }

  if (replyText) {
    const description = replyText.length <= 4096 ? replyText : `${replyText.slice(0, 4093)}...`;
    const replyEmbed = createModernEmbed('💡 رد ذكي', description, 0x00d4ff);

    try {
      await message.reply({ embeds: [replyEmbed] });
      return;
    } catch (err) {
      console.warn('GPT message reply failed:', err.message);
    }
  }

  const fallbackReply = buildSmartReply(message.content, userName);
  try {
    await message.reply({ embeds: [fallbackReply] });
  } catch (err) {
    console.warn('Message reply failed:', err.message);
  }
});

// Welcome and goodbye messages
client.on(Events.GuildMemberAdd, async (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  const embed = new EmbedBuilder()
    .setTitle(`🎉 مرحبًا ${member.user.username}`)
    .setDescription(`أهلاً بك في **${member.guild.name}**! نتمنى لك وقتًا ممتعًا.`)
    .setColor(0x57F287)
    .setTimestamp();
  try {
    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.warn('Welcome message failed:', err.message);
  }
});

client.on(Events.GuildMemberRemove, async (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  const embed = new EmbedBuilder()
    .setTitle(`👋 وداعًا ${member.user.username}`)
    .setDescription('نتمنى له التوفيق!')
    .setColor(0xED4245)
    .setTimestamp();
  try {
    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.warn('Goodbye message failed:', err.message);
  }
});

client.on(Events.Error, (error) => {
  console.error('Discord Client Error:', error);
});

client.on(Events.ShardError, (error) => {
  console.error('Shard Error:', error);
});

client.on(Events.ShardDisconnect, (event) => {
  console.warn('Shard disconnected:', event);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, logging out...');
  client.destroy();
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('⚠️ أضف الرمز في متغير البيئة DISCORD_TOKEN');
  process.exit(1);
}

// Login with reconnection support
async function loginWithRetry(retries = 5) {
  for (let i = 0; i < retries; i++) {
    try {
      await client.login(process.env.DISCORD_TOKEN);
      console.log('✅ تم تسجيل الدخول بنجاح');
      return;
    } catch (error) {
      console.error(`❌ فشل تسجيل الدخول (محاولة ${i + 1}/${retries}):`, error.message);
      if (i < retries - 1) {
        const delay = 5000 * (i + 1);
        console.log(`⏳ إعادة المحاولة خلال ${delay / 1000} ثانية...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  console.error('❌ فشلت جميع محاولات الاتصال');
  process.exit(1);
}

if (require.main === module) {
  loginWithRetry();
}

module.exports = {
  getInfoCommandResponse,
};
