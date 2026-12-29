const { Telegraf, Markup } = require('telegraf');
const express = require('express');

const BOT_TOKEN = '9112634389:AAHpbQytu-VZCU4qRxckdofK2MI0YNh7L_0';
const CHANNEL_USERNAME = '@KINGFARAHI_4K';

const bot = new Telegraf(BOT_TOKEN);
const app = express();
const PORT = process.env.PORT || 3000;

// بررسی عضویت کاربر در کانال
async function isUserJoined(ctx, userId) {
  try {
    const member = await ctx.telegram.getChatMember(CHANNEL_USERNAME, userId);
    return ['member', 'administrator', 'creator'].includes(member.status);
  } catch (error) {
    return false;
  }
}

// پیام جوین اجباری فونت‌دار
function sendJoinMessage(ctx) {
  const channelLink = 'https://t.me' + CHANNEL_USERNAME.replace('@', '');
  return ctx.reply(
    '⚠️ بـࢪای اسـتـفـاده از ࢪبـات و داטּـݪـۅد ۅیـدیـۅهـا، ابـتـدا دࢪ کـاטּـاݪ مـا عـضـۅ شـۅیـد ۅ سـپـس دکـمـه «عـضـۅ شـدم ✅» ࢪا بـزטּـیـد:',
    Markup.inlineKeyboard([
      [Markup.button.url('📢 عـضـۅیـت دࢪ کـاטּـاݪ', channelLink)],
      [Markup.button.callback('عـضـۅ شـدم ✅', 'check_join')]
    ])
  );
}

// پیام استارت فونت‌دار
bot.start(async (ctx) => {
  const joined = await isUserJoined(ctx, ctx.from.id);
  if (!joined) return sendJoinMessage(ctx);
  ctx.reply('سـݪام! خـۅش آمـدیـد 👋\n\nݪـیـטּـک ۅیـدیـۅی تـیـک‌تـاک ࢪا بـفـࢪسـتـیـد تـا بـدۅטּ ۅاتـࢪمـاࢪک بـࢪایـتـاטּ داטּـݪـۅد کـטּـم. 🎬');
});

// بررسی دکمه عضو شدم
bot.action('check_join', async (ctx) => {
  const joined = await isUserJoined(ctx, ctx.from.id);
  if (joined) {
    await ctx.answerCbQuery('عـضـۅیـت شـمـا تـایـیـد شـد! ✅');
    await ctx.deleteMessage().catch(() => {});
    ctx.reply('مـمـטּـۅטּ از عـضـۅیـت شـمـا! حـاݪا ݪـیـטּـک ۅیـدیـۅی تـیـک‌تـاک ࢪا بـفـࢪسـتـیـد. 🎬');
  } else {
    await ctx.answerCbQuery('❌ هـטּـۅز دࢪ کـاטּـاݪ عـضـۅ טּـشـده‌ایـد!', { show_alert: true });
  }
});

// پردازش و دانلود لینک تیک‌تاک
bot.on('text', async (ctx) => {
  const joined = await isUserJoined(ctx, ctx.from.id);
  if (!joined) return sendJoinMessage(ctx);

  const text = ctx.message.text;
  if (!text.includes('tiktok.com')) {
    return ctx.reply('❌ ݪـطـفـاً یـک ݪـیـטּـک مـعـتـبـࢪ از تـیـک‌تـاک بـفـࢪسـتـیـد.');
  }

  const waitMsg = await ctx.reply('دࢪ حـاݪ دࢪیـافـت ۅیـدیـۅ... ⏳');

  try {
    const apiRes = await fetch('https://tikwm.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ url: text })
    });
    const json = await apiRes.json();

    if (json.code === 0 && json.data) {
      await ctx.replyWithVideo(json.data.play, {
        caption: `🎬 ${json.data.title || 'ۅیـدیـۅ تـیـک‌تـاک'}\n\n✅ داטּـݪـۅد شـده بـدۅטּ ۅاتـࢪمـاࢪک\n🆔 ${CHANNEL_USERNAME}`
      });
      if (json.data.music) {
        await ctx.replyWithAudio(json.data.music, { title: 'صـدای ۅیـدیـۅ (MP3)' });
      }
    } else {
      ctx.reply('❌ خـطـا دࢪ دࢪیـافـت ۅیـدیـۅ. مـطـمـئـטּ شـۅیـد صـفـحـه خـصـۅصـی (Private) טּـبـاشـد.');
    }
  } catch (err) {
    ctx.reply('❌ مـشـکـݪـی دࢪ اࢪتـبـاط بـا سـࢪۅࢪ پـیـش آمـد.');
  }

  ctx.telegram.deleteMessage(ctx.chat.id, waitMsg.message_id).catch(() => {});
});

bot.launch();
app.get('/', (req, res) => res.send('ࢪبـات داטּـݪـۅد تـیـک‌تـاک فـعـاݪ اسـت!'));
app.listen(PORT, () => console.log('Running on port ' + PORT));
