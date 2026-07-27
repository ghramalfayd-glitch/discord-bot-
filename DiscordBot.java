package com.example.discordbot;

import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.entities.MessageChannel;
import net.dv8tion.jda.api.events.message.MessageReceivedEvent;
import net.dv8tion.jda.api.hooks.ListenerAdapter;

import java.io.InputStream;
import java.util.Properties;

public class DiscordBot {
    public static void main(String[] args) throws Exception {
        String token = System.getenv("DISCORD_TOKEN");
        if (token == null || token.isBlank()) {
            Properties props = new Properties();
            try (InputStream in = DiscordBot.class.getClassLoader().getResourceAsStream("config.properties")) {
                if (in != null) props.load(in);
            }
            token = props.getProperty("token", "").trim();
        }

        if (token == null || token.isBlank()) {
            System.err.println("Please set the bot token either in the DISCORD_TOKEN environment variable or in src/main/resources/config.properties (token=YOUR_TOKEN)");
            System.exit(1);
        }

        JDA jda = JDABuilder.createDefault(token)
                .addEventListeners(new CommandListener())
                .build();

        jda.awaitReady();
        System.out.println("Bot is ready: " + jda.getSelfUser().getAsTag());
    }

    public static class CommandListener extends ListenerAdapter {
        @Override
        public void onMessageReceived(MessageReceivedEvent event) {
            if (event.getAuthor().isBot()) return;
            String content = event.getMessage().getContentRaw().trim();
            MessageChannel channel = event.getChannel();

            // Exact-match commands (ensure the exclamation mark is present)
            switch (content) {
                case "help!":
                    channel.sendMessage("📌 قائمة الأوامر المتاحة في البوت:\n\n🔹 help! - يعرض هذه القائمة المساعدة.\n🔹 rules! - يعرض قوانين وشروط السيرفر.\n🔹 contact! - يعرض طرق التواصل مع الدعم الفني.\n🔹 github! - يعرض رابط مستودع الكود الخاص بالمشروع.\n🔹 about! - يعرض معلومات ونبذة تعريفية عن هذا البوت.").queue();
                    break;

                case "rules!":
                    channel.sendMessage("📜 قوانين السيرفر:\n\nالاحترام المتبادل بين جميع الأعضاء.\nيمنع نشر الروابط الخارجية غير المصرح بها.\nيمنع السب أو إثارة المشاكل بجميع أشكالها.").queue();
                    break;

                case "contact!":
                    channel.sendMessage("📞 طرق التواصل والدعم:\n\n• البريد الإلكتروني: support@example.com\n• تذكر فتح تذكرة (Ticket) في قسم الدعم إذا واجهتك مشكلة.").queue();
                    break;

                case "github!":
                    channel.sendMessage("💻 رابط مشروع البوت على GitHub:\n\n[ضع هنا رابط الجيت هاب الخاص بك أو اترك مكاناً فارغاً لأضعه أنا]").queue();
                    break;

                case "about!":
                    channel.sendMessage("🤖 نبذة عن البوت:\n\nهذا البوت تم إنشاؤه كجزء من تكليف CodaCast التدريبي باستخدام لغة Java و الذكاء الاصطناعي.").queue();
                    break;

                default:
                    // ignore other messages
            }
        }
    }
}
