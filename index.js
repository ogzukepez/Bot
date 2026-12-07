const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder
} = require('discord.js');
const CONFIG = require('./config');

async function getTextChannelSafe(guild, channelId) {
    if (!guild || !channelId) return null;
    try {
        const channel =
            guild.channels.cache.get(channelId) ||
            (await guild.channels.fetch(channelId).catch(() => null));
        return channel && channel.isTextBased() ? channel : null;
    } catch {
        return null;
    }
}

function createBaseEmbed({ color, title, description, thumbnail = false }) {
    const embed = new EmbedBuilder()
        .setColor(color)
        .setAuthor({
            name: title,
            iconURL: CONFIG.SERVER.ICON_URL
        })
        .setDescription(description)
        .setFooter({
            text: CONFIG.SERVER.FOOTER,
            iconURL: CONFIG.SERVER.ICON_URL
        });

    if (thumbnail && CONFIG.SERVER.ICON_URL) {
        embed.setThumbnail(CONFIG.SERVER.ICON_URL);
    }

    return embed;
}

async function sendPanel({ guild, channelId, label, embed, components = [] }) {
    try {
        const channel = await getTextChannelSafe(guild, channelId);
        if (!channel) return;

        await channel.send({
            embeds: [embed],
            components
        });
    } catch (err) {
        console.error(`[PANEL HATA] ${label}:`, err.message);
    }
}

async function buildTicketPanel(guild) {
    const embed = createBaseEmbed({
        color: '#2ecc71',
        title: `${CONFIG.SERVER.NAME} Destek Merkezi`,
        thumbnail: true,
        description:
            `Sunucumuzla ilgili tüm soru, öneri ve sorunlarınız için destek ekibimize buradan ulaşabilirsiniz.\n\n` +
            `**Talep Oluşturma Adımları**\n` +
            `1. Aşağıdaki menüden ilgilendiğiniz kategoriyi seçin.\n` +
            `2. Açılan forma oyun içi isminizi ve sorununuzu yazın.\n` +
            `3. Size özel açılan odada ekibimiz sizinle ilgilenecektir.\n\n` +
            `📌 **Bilgilendirme**\n` +
            `• Aynı anda yalnızca **bir** destek talebiniz açık olabilir.\n` +
            `• Talebiniz yanıtsız kalırsa belirli süre sonra arşivlenir.`
    });

    const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('menu_ticket_category')
            .setPlaceholder('📁 Destek almak istediğiniz konuyu seçiniz...')
            .addOptions([
                {
                    label: 'Genel Destek',
                    description: 'Hesap, mağaza ve site problemleri',
                    value: 'genel',
                    emoji: '📨'
                },
                {
                    label: 'Skyblock Destek',
                    description: 'Skyblock moduyla ilişkili problemler',
                    value: 'skyblock',
                    emoji: '🏝️'
                }
            ])
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.TICKET_OPEN,
        label: 'Destek',
        embed,
        components: [row]
    });
}

async function buildBoosterPanel(guild) {
    try {
        await guild.members.fetch({ time: 5000 }).catch(() => {});
    } catch {}

    const boosters = guild.members.cache.filter(m => Boolean(m.premiumSince));
    const boostList =
        boosters.size > 0
            ? boosters
                  .map(b => {
                      const unixSec = Math.floor(b.premiumSinceTimestamp / 1000);
                      return `💎 ${b.user} - <t:${unixSec}:R> beri takviyeci`;
                  })
                  .slice(0, 8)
                  .join('\n')
            : 'Henüz takviye sağlayan bulunmamaktadır.';

    const embed = createBaseEmbed({
        color: '#f47fff',
        title: `${CONFIG.SERVER.NAME} Takviye Panosu`,
        thumbnail: true,
        description:
            `Sunucumuzu takviye ederek destekleyen tüm oyuncularımıza teşekkür ederiz. 💚\n\n` +
            `🚀 **Toplam Takviye:** \`${guild.premiumSubscriptionCount || 0}\`\n` +
            `👥 **Takviyeci Sayısı:** \`${boosters.size}\`\n` +
            `⭐ **Sunucu Seviyesi:** \`Seviye ${guild.premiumTier}\`\n\n` +
            `✨ **Takviyecilerimiz:**\n${boostList}`
    });

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('btn_boost_check')
            .setLabel('Boost Kontrol')
            .setStyle(ButtonStyle.Success)
            .setEmoji('💎')
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.BOOSTER_PANEL,
        label: 'Booster',
        embed,
        components: [row]
    });
}

async function buildAccountLinkPanel(guild) {
    const embed = createBaseEmbed({
        color: '#2ecc71',
        title: `${CONFIG.SERVER.NAME} Hesap Eşleme`,
        thumbnail: true,
        description:
            `Oyun hesabınızın güvenliğini en üst düzeye çıkarmak için hesabınızı eşleyin!\n\n` +
            `**Avantajlar:**\n▸ Olası çalınma durumlarında hak sahipliği kanıtı.\n▸ Özel çekiliş ve etkinliklere erişim.\n\n` +
            `⚠️ *Bu sistem sunucumuz açıldığında aktif duruma getirilecektir.*`
    });

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('btn_link_account')
            .setLabel('Hesabını Eşle (Yakında)')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true)
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.HESAP_ESLE,
        label: 'Hesap Eşle',
        embed,
        components: [row]
    });
}

async function buildStaffApplicationPanel(guild) {
    const embed = createBaseEmbed({
        color: '#3498db',
        title: `${CONFIG.SERVER.NAME} Yetkili Alımları`,
        thumbnail: true,
        description:
            `Ekibimize katılmak ister misiniz? Aşağıdaki butona tıklayarak başvuru formunu doldurabilirsiniz.`
    });

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('btn_staff_apply')
            .setLabel('Başvuru Yap')
            .setStyle(ButtonStyle.Primary)
            .setEmoji('📝')
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.BASVURU_FORM,
        label: 'Başvuru',
        embed,
        components: [row]
    });
}

async function buildSuggestionAndBugPanels(guild) {
    const suggestionEmbed = createBaseEmbed({
        color: '#f1c40f',
        title: `${CONFIG.SERVER.NAME} Öneri Merkezi`,
        description: `Fikirlerinizi yetkililere iletmek için butona tıklayınız.`
    });

    const suggestionRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('btn_create_suggestion')
            .setLabel('Öneri Bildir')
            .setStyle(ButtonStyle.Success)
            .setEmoji('💡')
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.ONERI_OLUSTUR,
        label: 'Öneri',
        embed: suggestionEmbed,
        components: [suggestionRow]
    });

    const bugEmbed = createBaseEmbed({
        color: '#e67e22',
        title: `${CONFIG.SERVER.NAME} Hata Bildirimi`,
        description: `Bulduğunuz hataları ileterek ödül kazanmak için butona basınız.`
    });

    const bugRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('btn_create_bug')
            .setLabel('Hata Bildir')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('⚠️')
    );

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.HATA_OLUSTUR,
        label: 'Hata',
        embed: bugEmbed,
        components: [bugRow]
    });
}

async function buildRulesPanel(guild) {
    const embed = createBaseEmbed({
        color: '#2ecc71',
        title: `${CONFIG.SERVER.NAME} Resmi Sunucu Kuralları`,
        thumbnail: true,
        description:
            `1. **Saygı ve Düzen:** Topluluk üyelerine hakaret, küfür ve argo kesinlikle yasaktır.\n` +
            `2. **Hile ve Üçüncü Parti Yazılımlar:** Oyun dengesini bozan makro, client vb. sınırsız uzaklaştırma sebebidir.\n` +
            `3. **Reklam ve Tanıtım:** Başka Discord sunucusu, site veya YouTube tanıtımı yasaktır.\n` +
            `4. **Destek Sistemi:** Yetkilileri gereksiz etiketlemeyiniz; taleplerinizi Destek Talebi kanallarından iletiniz.`
    });

    await sendPanel({
        guild,
        channelId: CONFIG.CHANNELS.RULES,
        label: 'Kurallar',
        embed
    });
}

async function buildAllPanels(guild) {
    if (!guild) return;

    await buildTicketPanel(guild);
    await buildBoosterPanel(guild);
    await buildAccountLinkPanel(guild);
    await buildStaffApplicationPanel(guild);
    await buildSuggestionAndBugPanels(guild);
    await buildRulesPanel(guild);
}

module.exports = { buildAllPanels };
