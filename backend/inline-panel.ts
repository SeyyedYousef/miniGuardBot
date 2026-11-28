import { type BotLang, escapeHtml, resolveBotLang } from './bot-engine.js';

export interface PanelInlineButton {
	text: string;
	callback_data?: string;
	url?: string;
	web_app?: { url: string };
}

export interface PanelRenderResult {
	text: string;
	reply_markup: {
		inline_keyboard: PanelInlineButton[][];
	};
}

export interface PanelLockDefinition {
	key: string;
	shortCode: string;
	page: 1 | 2 | 3;
	labelFa: string;
	labelPs: string;
	labelEn: string;
	isMedia?: boolean;
}

export const PANEL_LOCK_ITEMS: PanelLockDefinition[] = [
	// Page 1: Core Spam & Media
	{
		key: 'removeLinks',
		shortCode: 'lnk',
		page: 1,
		labelFa: 'لینک‌ها',
		labelPs: 'لینکونه',
		labelEn: 'Links',
	},
	{
		key: 'removeTgLinks',
		shortCode: 'tgl',
		page: 1,
		labelFa: 'لینک تلگرام',
		labelPs: 'ټیلیګرام لینک',
		labelEn: 'TG Links',
	},
	{
		key: 'blockForwards',
		shortCode: 'fwd',
		page: 1,
		labelFa: 'فوروارد',
		labelPs: 'فارورډ',
		labelEn: 'Forwards',
	},
	{
		key: 'blockChannelForwards',
		shortCode: 'cfw',
		page: 1,
		labelFa: 'فوروارد کانال',
		labelPs: 'چینل فارورډ',
		labelEn: 'Channel Fwd',
	},
	{
		key: 'LockPhotos',
		shortCode: 'pho',
		page: 1,
		labelFa: 'عکس',
		labelPs: 'انځورونه',
		labelEn: 'Photos',
		isMedia: true,
	},
	{
		key: 'LockVideos',
		shortCode: 'vid',
		page: 1,
		labelFa: 'ویدیو',
		labelPs: 'ویډیوګانې',
		labelEn: 'Videos',
		isMedia: true,
	},
	{
		key: 'LockGIFs',
		shortCode: 'gif',
		page: 1,
		labelFa: 'گیف',
		labelPs: 'ګیفونه',
		labelEn: 'GIFs',
		isMedia: true,
	},
	{
		key: 'LockStickers',
		shortCode: 'stk',
		page: 1,
		labelFa: 'استیکر',
		labelPs: 'سټیکرونه',
		labelEn: 'Stickers',
		isMedia: true,
	},
	// Page 2: Audio, Files, Text & Entities
	{
		key: 'LockVoice',
		shortCode: 'voi',
		page: 2,
		labelFa: 'ویس',
		labelPs: 'غږیز پیغام',
		labelEn: 'Voice',
		isMedia: true,
	},
	{
		key: 'LockAudio',
		shortCode: 'aud',
		page: 2,
		labelFa: 'موزیک/صدا',
		labelPs: 'آډیو',
		labelEn: 'Audio',
		isMedia: true,
	},
	{
		key: 'LockFiles',
		shortCode: 'fil',
		page: 2,
		labelFa: 'فایل/سند',
		labelPs: 'فایلونه',
		labelEn: 'Files',
		isMedia: true,
	},
	{
		key: 'LockText',
		shortCode: 'txt',
		page: 2,
		labelFa: 'پیام متنی',
		labelPs: 'متني پیغام',
		labelEn: 'Text Msgs',
	},
	{
		key: 'removeMentions',
		shortCode: 'mnt',
		page: 2,
		labelFa: 'منشن/آیدی',
		labelPs: 'مینشن/@',
		labelEn: 'Mentions',
	},
	{
		key: 'removeHashtags',
		shortCode: 'htg',
		page: 2,
		labelFa: 'هشتگ',
		labelPs: 'هشتګ',
		labelEn: 'Hashtags',
	},
	{
		key: 'blockPhoneNumbers',
		shortCode: 'phn',
		page: 2,
		labelFa: 'شماره تماس',
		labelPs: 'تلیفون شمېره',
		labelEn: 'Phone #',
	},
	{
		key: 'blockCommands',
		shortCode: 'cmd',
		page: 2,
		labelFa: 'دستورات /',
		labelPs: 'کمانډونه /',
		labelEn: 'Commands',
	},
	// Page 3: Protocol, Bots & Anti-Raid
	{
		key: 'blockBots',
		shortCode: 'bot',
		page: 3,
		labelFa: 'ربات‌ها',
		labelPs: 'بوټان',
		labelEn: 'Bots',
	},
	{
		key: 'blockBotInvites',
		shortCode: 'bin',
		page: 3,
		labelFa: 'دعوت ربات',
		labelPs: 'د بوټ بلنه',
		labelEn: 'Bot Invites',
	},
	{
		key: 'blockExternalReplies',
		shortCode: 'xrp',
		page: 3,
		labelFa: 'ریپلای خارجی',
		labelPs: 'بهرنی ریپلای',
		labelEn: 'Ext Replies',
	},
	{
		key: 'blockStories',
		shortCode: 'str',
		page: 3,
		labelFa: 'استوری',
		labelPs: 'سټوري',
		labelEn: 'Stories',
	},
	{
		key: 'removeSystemMsgs',
		shortCode: 'sys',
		page: 3,
		labelFa: 'پیام ورود',
		labelPs: 'د ننوتلو پیغام',
		labelEn: 'Join Msgs',
	},
	{
		key: 'removeLeaveMsgs',
		shortCode: 'lvm',
		page: 3,
		labelFa: 'پیام خروج',
		labelPs: 'د وتلو پیغام',
		labelEn: 'Leave Msgs',
	},
	{
		key: 'blockCustomEmoji',
		shortCode: 'cem',
		page: 3,
		labelFa: 'ایموجی پریمیوم',
		labelPs: 'پریمیوم ایموجي',
		labelEn: 'Custom Emoji',
	},
	{
		key: 'blockSpoilers',
		shortCode: 'spl',
		page: 3,
		labelFa: 'اسپویلر',
		labelPs: 'سپوایلر',
		labelEn: 'Spoilers',
	},
];

export const LOCK_BY_SHORT_CODE = new Map<string, PanelLockDefinition>(
	PANEL_LOCK_ITEMS.map((item) => [item.shortCode, item]),
);

export function resolveNaturalLockKey(
	rawTarget: string,
): { kind: 'emergency' } | { kind: 'lock'; key: string; labelFa: string } | null {
	const t = (rawTarget || '').trim().toLowerCase();
	if (!t) return null;
	if (
		t === 'گروه' ||
		t === 'چت' ||
		t === 'همه' ||
		t === 'کل گروه' ||
		t === 'ګروپ' ||
		t === 'chat' ||
		t === 'group' ||
		t === 'all'
	) {
		return { kind: 'emergency' };
	}

	const aliases: Array<[string[], string]> = [
		[['لینک', 'لینکها', 'لینک‌ها', 'link', 'links', 'url', 'لینکونه'], 'removeLinks'],
		[['لینک تلگرام', 'tglink', 'tglinks', 'تلگرام'], 'removeTgLinks'],
		[['فوروارد', 'فروارد', 'forward', 'forwards', 'fwd', 'فارورډ'], 'blockForwards'],
		[['فوروارد کانال', 'چینل فارورډ', 'channelfwd', 'کانال'], 'blockChannelForwards'],
		[['عکس', 'تصویر', 'photo', 'photos', 'image', 'انځور', 'انځورونه'], 'LockPhotos'],
		[['ویدیو', 'فیلم', 'video', 'videos', 'ویډیو'], 'LockVideos'],
		[['گیف', 'انیمیشن', 'gif', 'gifs', 'animation', 'ګیف'], 'LockGIFs'],
		[['استیکر', 'sticker', 'stickers', 'سټیکر'], 'LockStickers'],
		[['ویس', 'صدا', 'voice', 'غږ'], 'LockVoice'],
		[['موزیک', 'آهنگ', 'audio', 'music', 'آډیو'], 'LockAudio'],
		[['فایل', 'سند', 'file', 'files', 'document', 'documents', 'فایلونه'], 'LockFiles'],
		[['متن', 'پیام متنی', 'text', 'متنونه'], 'LockText'],
		[['منشن', 'آیدی', 'یوزرنیم', 'mention', 'mentions', 'username', 'مینشن'], 'removeMentions'],
		[['هشتگ', 'hashtag', 'hashtags', 'هشتګ'], 'removeHashtags'],
		[['شماره', 'شماره تماس', 'تلفن', 'phone', 'phones', 'تلیفون'], 'blockPhoneNumbers'],
		[['دستور', 'دستورات', 'command', 'commands', 'کمانډ'], 'blockCommands'],
		[['ربات', 'ربات‌ها', 'بات', 'bot', 'bots', 'بوټ', 'بوټان'], 'blockBots'],
		[['استوری', 'story', 'stories', 'سټوري'], 'blockStories'],
		[['اسپویلر', 'spoiler', 'spoilers', 'سپوایلر'], 'blockSpoilers'],
		[['ایموجی', 'emoji', 'emojis', 'ایموجي'], 'blockCustomEmoji'],
		[['ریپلای خارجی', 'external', 'crosschat'], 'blockExternalReplies'],
	];

	for (const [words, key] of aliases) {
		if (words.some((w) => t === w || t.includes(w))) {
			const def = PANEL_LOCK_ITEMS.find((i) => i.key === key);
			return { kind: 'lock', key, labelFa: def?.labelFa || key };
		}
	}
	return null;
}

export function isLockEnabledInFull(
	crCfg: Record<string, any> | undefined,
	key: string,
	fallback = false,
): boolean {
	if (!crCfg || crCfg[key] === undefined) return fallback;
	const raw = crCfg[key];
	if (typeof raw === 'boolean') return raw;
	if (raw && typeof raw === 'object') return Boolean(raw.enabled);
	return fallback;
}

export interface InteractivePanelSnapshot {
	chatId: number;
	groupId: string;
	chatTitle: string;
	lang: BotLang;
	inPrivateChat: boolean;
	miniAppUrl: string;
	botUsername?: string;
	adminCount: number;
	botEnabled: boolean;
	emergencyLock: boolean;
	removeLinks: boolean;
	floodLimit: number;
	floodWindowSec: number;
	quietHoursActive: boolean;
	fullSettings: Record<string, any>;
	addCounterCfg: {
		enabled: boolean;
		sendProgressMessage: boolean;
		sendCompletionMessage: boolean;
		requireTargetToChat: boolean;
		requiredCount: number;
		preventDuplicateReadd: boolean;
		ignoreBots: boolean;
		countAdmins: boolean;
		countInviteLinks: boolean;
		autoDeleteSec: number;
		resetPeriodDays: number;
		leaderboardEnabled: boolean;
		exemptions: string[];
	};
	addCounterStats: {
		totalGroupAdds: number;
		trackedUsers: number;
		completedUsers: number;
		leaderboard: Array<{ userId: number; name: string; count: number }>;
	};
	analytics: {
		totalMessages: number;
		spamBlocked: number;
		warningsIssued: number;
		mutedUsers: number;
		bannedUsers: number;
		activeUsersCount: number;
		todayMessages: number;
		todaySpam: number;
	};
}

export type PromptFieldKey =
	| 'welcomeText'
	| 'warningText'
	| 'rulesText'
	| 'addCounterText'
	| 'addCounterCompleteText'
	| 'forceAddText'
	| 'forceJoinText'
	| 'addChannel'
	| 'addExempt'
	| 'addWord';

function pickLang(lang: BotLang, fa: string, ps: string, en: string): string {
	const r = resolveBotLang(lang);
	if (r === 'ps') return ps;
	if (r === 'fa') return fa;
	return en;
}

function makeCb(chatId: number, action: string): string {
	// Telegram Bot API hard limit: callback_data <= 64 UTF-8 bytes
	return `ip:${chatId}:${action}`.slice(0, 64);
}

function buildMiniAppButton(ctx: InteractivePanelSnapshot, label: string): PanelInlineButton {
	const panelUrl = `${ctx.miniAppUrl}#/group/${ctx.groupId}`;
	// CRITICAL Telegram Bot API constraint:
	// InlineKeyboardButton.web_app is ONLY allowed in private chats (400 BUTTON_TYPE_INVALID in groups!)
	if (ctx.inPrivateChat) {
		return { text: label, web_app: { url: panelUrl } };
	}
	const cleanBot = (ctx.botUsername || 'MiniGuardBot').replace(/^@/, '');
	return {
		text: label,
		url: `https://t.me/${cleanBot}?start=panel_${ctx.groupId}`,
	};
}

function onOff(v: boolean, lang: BotLang): string {
	if (v) return pickLang(lang, '✅ روشن', '✅ فعال', '✅ ON');
	return pickLang(lang, '⚪ خاموش', '⚪ بند', '⚪ OFF');
}

function penaltyLabel(p: string, lang: BotLang): string {
	switch (p) {
		case 'warn':
			return pickLang(lang, '⚠️ اخطار', '⚠️ خبرداری', '⚠️ Warn');
		case 'mute_1h':
			return pickLang(lang, '🔇 سکوت ۱س', '🔇 ۱س بې‌غږه', '🔇 Mute 1h');
		case 'mute_24h':
			return pickLang(lang, '🔇 سکوت ۲۴س', '🔇 ۲۴س بې‌غږه', '🔇 Mute 24h');
		case 'kick':
			return pickLang(lang, '👢 اخراج', '👢 ایستل', '👢 Kick');
		case 'ban':
			return pickLang(lang, '🚫 بن دائم', '🚫 دایمي بن', '🚫 Ban');
		default:
			return pickLang(lang, '🗑️ فقط حذف', '🗑️ یوازې حذف', '🗑️ Delete');
	}
}

export function buildInteractivePanelView(
	ctx: InteractivePanelSnapshot,
	view: string = 'main',
): PanelRenderResult {
	const lang = resolveBotLang(ctx.lang);
	const t = (fa: string, ps: string, en: string) => pickLang(lang, fa, ps, en);
	const titleSafe = escapeHtml(ctx.chatTitle || 'Group');
	const full = ctx.fullSettings || {};
	const cr = full.content_restrictions || {};
	const gen = full.general || {};
	const lim = full.limits || {};
	const mm = full.mandatory_membership || {};
	const qh = full.quiet_hours || {};
	const ac = ctx.addCounterCfg;

	const cb = (act: string) => makeCb(ctx.chatId, act);
	const backRow: PanelInlineButton[] = [
		{
			text: t('🔙 بازگشت به منوی اصلی', '🔙 اصلي مینو ته ستنېدل', '🔙 Back to Main Menu'),
			callback_data: cb('v:main'),
		},
		{
			text: t('❌ بستن پنل', '❌ پینل تړل', '❌ Close'),
			callback_data: cb('close'),
		},
	];

	// ── 1. CONTENT LOCKS (Paginated 1..3) ──
	if (view.startsWith('locks')) {
		const pageNum = Number(view.split(':')[1] || 1) as 1 | 2 | 3;
		const page: 1 | 2 | 3 = pageNum === 2 ? 2 : pageNum === 3 ? 3 : 1;
		const pageItems = PANEL_LOCK_ITEMS.filter((item) => item.page === page);
		const activeTotal = PANEL_LOCK_ITEMS.filter((item) =>
			isLockEnabledInFull(cr, item.key, item.key === 'removeLinks' ? ctx.removeLinks : false),
		).length;

		const rows: PanelInlineButton[][] = [];
		for (let i = 0; i < pageItems.length; i += 2) {
			const pair = pageItems.slice(i, i + 2).map((item) => {
				const enabled = isLockEnabledInFull(
					cr,
					item.key,
					item.key === 'removeLinks' ? ctx.removeLinks : false,
				);
				const lbl = lang === 'ps' ? item.labelPs : lang === 'fa' ? item.labelFa : item.labelEn;
				return {
					text: `${enabled ? '🔒' : '🔓'} ${lbl}`,
					callback_data: cb(`lk:${item.shortCode}:${page}`),
				};
			});
			rows.push(pair);
		}

		// Pagination row
		rows.push([
			{
				text: page === 1 ? '• 1 •' : '1️⃣',
				callback_data: cb('v:locks:1'),
			},
			{
				text: page === 2 ? '• 2 •' : '2️⃣',
				callback_data: cb('v:locks:2'),
			},
			{
				text: page === 3 ? '• 3 •' : '3️⃣',
				callback_data: cb('v:locks:3'),
			},
		]);

		// Bulk actions
		rows.push([
			{
				text: t('🔒 قفل همه رسانه‌ها', '🔒 ټولې رسنۍ قلفول', '🔒 Lock All Media'),
				callback_data: cb(`lkb:media:${page}`),
			},
			{
				text: t('🔓 باز کردن همه قفل‌ها', '🔓 ټول قلفونه خلاصول', '🔓 Unlock All'),
				callback_data: cb(`lkb:none:${page}`),
			},
		]);
		rows.push(backRow);

		const text =
			`🛡️ <b>${t('قفل‌های محتوا و فایروال', 'د محتوا او فایروال قلفونه', 'Content & Firewall Locks')} — ${titleSafe}</b>\n\n` +
			`• ${t('صفحه', 'پاڼه', 'Page')}: <b>${page}/3</b>\n` +
			`• ${t('تعداد قفل‌های فعال', 'فعال قلفونه', 'Active Locks')}: <b>${activeTotal} / ${PANEL_LOCK_ITEMS.length}</b>\n\n` +
			`${t('روی هر مورد بزنید تا بلافاصله قفل (🔒) یا باز (🔓) شود:', 'پر هرې برخې کلیک وکړئ ترڅو سمدستي قلف (🔒) یا خلاص (🔓) شي:', 'Tap any rule to toggle lock (🔒) or unlock (🔓) instantly:')}`;

		return { text, reply_markup: { inline_keyboard: rows } };
	}

	// ── 2. ADD-COUNTER SUB-PANEL (Minimal & Clean) ──
	if (view === 'addc') {
		const targetLabel =
			ac.requiredCount > 0
				? `${ac.requiredCount} ${t('نفر', 'کسان', 'members')}`
				: t('آزاد (بدون سقف)', 'آزاد (بې حده)', 'Open (0)');

		const text =
			`➕ <b>${t('ادشمار', 'اډشمېر', 'Add-Counter')} — ${titleSafe}</b>\n\n` +
			`• ${t('وضعیت', 'حالت', 'Status')}: <b>${onOff(ac.enabled, lang)}</b>\n` +
			`• ${t('هدف دعوت', 'د بلنې هدف', 'Target')}: <b>${targetLabel}</b>\n` +
			`• ${t('اد اجباری چت', 'اجباري چټ', 'Force Add')}: <b>${onOff(ac.requireTargetToChat, lang)}</b>\n` +
			`• ${t('آمار کل', 'ټول اډونه', 'Total Adds')}: <b>${ctx.addCounterStats.totalGroupAdds}</b> (${ctx.addCounterStats.trackedUsers} ${t('نفر', 'کسان', 'users')})`;

		const rows: PanelInlineButton[][] = [
			[
				{
					text: `${ac.enabled ? '✅' : '⚪'} ${t('ادشمار', 'اډشمېر', 'Add-Counter')}`,
					callback_data: cb('ac:t:en'),
				},
				{
					text: `${ac.requireTargetToChat ? '🔒' : '🔓'} ${t('اد اجباری چت', 'اجباري چټ', 'Force Add')}`,
					callback_data: cb('ac:t:req'),
				},
			],
			[
				{ text: '➖ 1', callback_data: cb('ac:step:-1') },
				{
					text: `🎯 ${t('هدف', 'هدف', 'Target')}: ${ac.requiredCount}`,
					callback_data: cb('v:addc'),
				},
				{ text: '➕ 1', callback_data: cb('ac:step:1') },
			],
			[
				{ text: ac.requiredCount === 0 ? '• 0 •' : '0', callback_data: cb('ac:set:0') },
				{ text: ac.requiredCount === 3 ? '• 3 •' : '3', callback_data: cb('ac:set:3') },
				{ text: ac.requiredCount === 5 ? '• 5 •' : '5', callback_data: cb('ac:set:5') },
				{ text: ac.requiredCount === 10 ? '• 10 •' : '10', callback_data: cb('ac:set:10') },
				{ text: ac.requiredCount === 20 ? '• 20 •' : '20', callback_data: cb('ac:set:20') },
			],
			[
				{
					text: t('🏆 برترین‌ها', '🏆 غوره بلونکي', '🏆 Leaderboard'),
					callback_data: cb('v:ac_top'),
				},
				{
					text: t('✏️ متن پیام', '✏️ پیغام متن', '✏️ Edit Message'),
					callback_data: cb('pr:addCounterText'),
				},
			],
			[
				{
					text: t('⚙️ تنظیمات پیشرفته', '⚙️ پرمختللي تنظیمات', '⚙️ Advanced'),
					callback_data: cb('v:addc_adv'),
				},
				{
					text: t('♻️ ریست آمار', '♻️ شمېر صفرول', '♻️ Reset'),
					callback_data: cb('v:ac_rst'),
				},
			],
			backRow,
		];

		return { text, reply_markup: { inline_keyboard: rows } };
	}

	// ── 2a. ADD-COUNTER ADVANCED SUB-PANEL ──
	if (view === 'addc_adv') {
		const resetLabel =
			ac.resetPeriodDays === 0
				? t('دائمی', 'دایمي', 'Never')
				: ac.resetPeriodDays === 1
					? t('روزانه', 'ورځنی', 'Daily')
					: ac.resetPeriodDays === 7
						? t('هفتگی', 'اونیز', 'Weekly')
						: `${ac.resetPeriodDays}d`;
		const delLabel = ac.autoDeleteSec > 0 ? `${ac.autoDeleteSec}s` : t('خاموش', 'بند', 'OFF');

		const text =
			`⚙️ <b>${t('تنظیمات پیشرفته ادشمار', 'د اډشمېر پرمختللي تنظیمات', 'Advanced Add-Counter')} — ${titleSafe}</b>\n\n` +
			`• ${t('حذف خودکار پیام', 'اتومات حذف', 'Auto-Delete')}: <b>${delLabel}</b>\n` +
			`• ${t('ریست دوره‌ای', 'دوره‌يي ریسیټ', 'Reset Cycle')}: <b>${resetLabel}</b>`;

		const rows: PanelInlineButton[][] = [
			[
				{
					text: `${ac.sendProgressMessage ? '💬' : '🔇'} ${t('پیام پیشرفت', 'د پرمختګ پیغام', 'Progress Msg')}`,
					callback_data: cb('ac:t:prg'),
				},
				{
					text: `${ac.sendCompletionMessage ? '🎉' : '🔇'} ${t('پیام تبریک', 'د مبارکۍ پیغام', 'Complete Msg')}`,
					callback_data: cb('ac:t:cmp'),
				},
			],
			[
				{
					text: `${ac.preventDuplicateReadd ? '🛡️' : '⚪'} ${t('ضد تقلب تکراری', 'تکرار ضد', 'Anti-Cheat')}`,
					callback_data: cb('ac:t:dup'),
				},
				{
					text: `${ac.ignoreBots ? '🤖' : '⚪'} ${t('حذف ربات‌ها', 'بوټان ردول', 'Ignore Bots')}`,
					callback_data: cb('ac:t:bot'),
				},
			],
			[
				{
					text: `${ac.countAdmins ? '👑' : '⚪'} ${t('شمارش ادمین', 'اډمین شمېرل', 'Count Admins')}`,
					callback_data: cb('ac:t:adm'),
				},
				{
					text: `${ac.countInviteLinks ? '🔗' : '⚪'} ${t('لینک دعوت', 'د بلنې لینک', 'Invite Links')}`,
					callback_data: cb('ac:t:lnk'),
				},
			],
			[
				{
					text: `⏱ ${t('حذف خودکار', 'اتومات حذف', 'Auto-Del')}: ${delLabel}`,
					callback_data: cb('ac:del'),
				},
				{
					text: `🗓 ${t('ریست دوره‌ای', 'دوره‌يي ریسیټ', 'Reset')}: ${resetLabel}`,
					callback_data: cb('ac:rday'),
				},
			],
			[
				{
					text: t('🔙 بازگشت به ادشمار', '🔙 اډشمېر ته ستنېدل', '🔙 Back to Add-Counter'),
					callback_data: cb('v:addc'),
				},
				{ text: t('❌ بستن', '❌ تړل', '❌ Close'), callback_data: cb('close') },
			],
		];

		return { text, reply_markup: { inline_keyboard: rows } };
	}

	// ── 2b. ADD-COUNTER LEADERBOARD VIEW ──
	if (view === 'ac_top') {
		const medals = ['🥇', '🥈', '🥉'];
		const list = ctx.addCounterStats.leaderboard.slice(0, 10);
		const body =
			list.length === 0
				? t(
						'📭 هنوز هیچ ادی در این دوره ثبت نشده است.',
						'📭 تر اوسه کوم اډ نه دی ثبت شوی.',
						'📭 No adds recorded yet.',
					)
				: list
						.map((item, i) => {
							const badge = medals[i] || `${i + 1}.`;
							const goal = ac.requiredCount > 0 ? ` / ${ac.requiredCount}` : '';
							return `${badge} <b>${escapeHtml(item.name)}</b> — <code>${item.count}${goal}</code>`;
						})
						.join('\n');

		const text =
			`🏆 <b>${t('برترین ادکنندگان', 'غوره بلونکي', 'Top Inviters')} — ${titleSafe}</b>\n\n` +
			`${body}\n\n` +
			`📊 ${t('مجموع کل ادهای گروه', 'د ګروپ ټول اډونه', 'Group Total')}: <b>${ctx.addCounterStats.totalGroupAdds}</b>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t(
								'📢 ارسال جدول در گروه',
								'📢 جدول په ګروپ کې خپرول',
								'📢 Post Leaderboard to Group',
							),
							callback_data: cb('act:posttop'),
						},
					],
					[
						{
							text: t('🔙 بازگشت به ادشمار', '🔙 اډشمېر ته ستنېدل', '🔙 Back to Add-Counter'),
							callback_data: cb('v:addc'),
						},
						{ text: t('❌ بستن', '❌ تړل', '❌ Close'), callback_data: cb('close') },
					],
				],
			},
		};
	}

	// ── 2c. ADD-COUNTER RESET CONFIRMATION ──
	if (view === 'ac_rst') {
		const text =
			`⚠️ <b>${t('تأیید صفر کردن شمارنده ادشمار', 'د اډشمېر صفرولو تایید', 'Confirm Add-Counter Reset')} — ${titleSafe}</b>\n\n` +
			`${t(
				`آیا مطمئن هستید که می‌خواهید آمار ادشمار همه کاربران (${ctx.addCounterStats.trackedUsers} کاربر و ${ctx.addCounterStats.totalGroupAdds} اد) را صفر کنید؟`,
				`ایا ډاډه یاست چې د ټولو کاروونکو (${ctx.addCounterStats.trackedUsers} کاروونکي) اډشمېر صفر کړئ؟`,
				`Are you sure you want to reset all add counts (${ctx.addCounterStats.trackedUsers} users / ${ctx.addCounterStats.totalGroupAdds} adds) to zero?`,
			)}`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t('✅ بله، کل آمار صفر شود', '✅ هو، ټول صفر کړه', '✅ Yes, Reset All'),
							callback_data: cb('ac:rstexec'),
						},
						{
							text: t('🔙 انصراف', '🔙 لغوه', '🔙 Cancel'),
							callback_data: cb('v:addc'),
						},
					],
				],
			},
		};
	}

	// ── 3. MANDATORY MEMBERSHIP & CAPTCHA ──
	if (view === 'mand') {
		const channels: string[] = Array.isArray(mm.required_channels) ? mm.required_channels : [];
		const exemptions: string[] = Array.isArray(mm.exemptions) ? mm.exemptions : [];
		const fjEnabled = Boolean(mm.force_join_enabled);
		const verEnabled = Boolean(mm.verification_enabled);

		const chText =
			channels.length > 0
				? channels.map((c) => `<code>${escapeHtml(String(c))}</code>`).join(' ، ')
				: t('هیچ کانالی ثبت نشده', 'هېڅ چینل نه دی ثبت شوی', 'None configured');

		const text =
			`📢 <b>${t('عضویت اجباری و کپچا', 'جبري غړیتوب او کپچا', 'Mandatory Membership & Captcha')} — ${titleSafe}</b>\n\n` +
			`• ${t('عضویت اجباری کانال', 'په چینل کې جبري غړیتوب', 'Force Channel Join')}: <b>${onOff(fjEnabled, lang)}</b>\n` +
			`• ${t('کانال‌های الزامی', 'لازمي چینلونه', 'Required Channels')}: ${chText}\n` +
			`• ${t('اد اجباری عضو', 'اجباري غړي بلل', 'Force Member Add')}: <b>${onOff(ac.requireTargetToChat, lang)}</b> (${ac.requiredCount})\n` +
			`• ${t('تأیید هویت ضدربات (کپچا)', 'د بوټ ضد کپچا', 'Anti-Bot Captcha')}: <b>${onOff(verEnabled, lang)}</b>\n` +
			`• ${t('کاربران معاف (VIP)', 'معاف شوي کاروونکي', 'Exempt Users (VIP)')}: <b>${exemptions.length}</b>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: `${fjEnabled ? '✅' : '⚪'} ${t('عضویت اجباری کانال', 'جبري چینل', 'Force Channel Join')}`,
							callback_data: cb('mn:t:fj'),
						},
						{
							text: `${verEnabled ? '✅' : '⚪'} ${t('کپچا ضدربات', 'بوټ ضد کپچا', 'Anti-Bot Captcha')}`,
							callback_data: cb('mn:t:ver'),
						},
					],
					[
						{
							text: t('➕ افزودن کانال اجباری', '➕ چینل ورزیاتول', '➕ Add Channel'),
							callback_data: cb('pr:addChannel'),
						},
						{
							text: t('🗑️ پاک کردن کانال‌ها', '🗑️ چینلونه پاکول', '🗑️ Clear Channels'),
							callback_data: cb('mn:clrch'),
						},
					],
					[
						{
							text: t('🌟 افزودن کاربر معاف', '🌟 معاف کارن ورزیاتول', '🌟 Add Exempt User'),
							callback_data: cb('pr:addExempt'),
						},
						{
							text: t('🗑️ پاک کردن معافیت‌ها', '🗑️ معافیتونه پاکول', '🗑️ Clear Exempts'),
							callback_data: cb('mn:clrex'),
						},
					],
					[
						{
							text: t(
								'➕ تنظیمات اد اجباری و ادشمار',
								'➕ د اډشمېر تنظیمات',
								'➕ Configure Forced Add',
							),
							callback_data: cb('v:addc'),
						},
					],
					backRow,
				],
			},
		};
	}

	// ── 4. ANTI-FLOOD & LIMITS ──
	if (view === 'lim') {
		const floodMax = Number(lim.floodMessages ?? ctx.floodLimit ?? 5);
		const floodWin = Number(lim.floodWindow ?? ctx.floodWindowSec ?? 5);
		const dupCount = Number(lim.duplicateCount ?? 0);
		const maxLen = Number(lim.maxLength ?? lim.maxChars ?? 0);
		const defPen = String(gen.defaultPenalty || 'delete');
		const autoWarn = Boolean(gen.autoWarning);
		const warnThresh = Number(gen.warningThreshold || 3);
		const bannedWords: string[] = Array.isArray(cr.bannedWords)
			? cr.bannedWords
			: Array.isArray(cr.blacklist)
				? cr.blacklist
				: [];

		const text =
			`⚡ <b>${t('ضدفلود، محدودیت‌ها و فیلتر کلمات', 'د فلډ ضد، محدودیتونه او ممنوعه کلمې', 'Anti-Flood, Limits & Word Filter')} — ${titleSafe}</b>\n\n` +
			`• ${t('حد مجاز رگباری (Flood)', 'د فلډ حد', 'Flood Limit')}: <b>${floodMax} ${t('پیام در', 'پیغامونه په', 'msgs /')} ${floodWin}s</b>\n` +
			`• ${t('ضد پیام تکراری', 'د تکرار پیغام ضد', 'Duplicate Limit')}: <b>${dupCount > 1 ? `${dupCount}x` : t('خاموش', 'بند', 'OFF')}</b>\n` +
			`• ${t('حداکثر طول پیام', 'د پیغام اعظمي اوږدوالی', 'Max Message Length')}: <b>${maxLen > 0 ? maxLen : t('نامحدود', 'بې حده', 'Unlimited')}</b>\n` +
			`• ${t('مجازات پیش‌فرض تخلف', 'اصلي سزا', 'Default Penalty')}: <b>${penaltyLabel(defPen, lang)}</b>\n` +
			`• ${t('اخطار خودکار', 'اتومات خبرداری', 'Auto-Warning')}: <b>${onOff(autoWarn, lang)}</b> (${t('سقف', 'حد', 'Max')}: ${warnThresh})\n` +
			`• ${t('کلمات ممنوعه ثبت‌شده', 'ثبت شوې ممنوعه کلمې', 'Banned Keywords')}: <b>${bannedWords.length}</b>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{ text: '➖', callback_data: cb('lm:fmsg:-1') },
						{
							text: `⚡ ${t('رگباری', 'فلډ', 'Flood')}: ${floodMax}`,
							callback_data: cb('v:lim'),
						},
						{ text: '➕', callback_data: cb('lm:fmsg:1') },
					],
					[
						{
							text: `⏱ ${t('بازه زمانی', 'وخت', 'Window')}: ${floodWin}s`,
							callback_data: cb('lm:fwin'),
						},
						{
							text: `🔁 ${t('تکراری', 'تکرار', 'Dup')}: ${dupCount > 1 ? `${dupCount}x` : 'OFF'}`,
							callback_data: cb('lm:dup'),
						},
					],
					[
						{
							text: `⚖️ ${t('مجازات', 'سزا', 'Penalty')}: ${penaltyLabel(defPen, lang)}`,
							callback_data: cb('lm:pen'),
						},
						{
							text: `📏 ${t('حداکثر طول', 'اوږدوالی', 'Max Len')}: ${maxLen > 0 ? maxLen : '∞'}`,
							callback_data: cb('lm:mlen'),
						},
					],
					[
						{
							text: `${autoWarn ? '✅' : '⚪'} ${t('اخطار خودکار', 'اتومات خبرداری', 'Auto-Warn')}`,
							callback_data: cb('lm:t:aw'),
						},
						{
							text: `⚠️ ${t('سقف اخطار', 'د خبرداري حد', 'Warn Max')}: ${warnThresh}`,
							callback_data: cb('lm:wth'),
						},
					],
					[
						{
							text: t('➕ افزودن کلمه ممنوعه', '➕ ممنوعه کلمه ورزیاتول', '➕ Add Banned Word'),
							callback_data: cb('pr:addWord'),
						},
						{
							text: t('🗑️ پاک کردن کلمات', '🗑️ کلمې پاکول', '🗑️ Clear Words'),
							callback_data: cb('lm:clrw'),
						},
					],
					backRow,
				],
			},
		};
	}

	// ── 5. QUIET HOURS & EMERGENCY LOCK ──
	if (view === 'quiet') {
		const periods: Array<{ start: string; end: string }> = Array.isArray(qh.periods)
			? qh.periods
			: [];
		const schedStr =
			periods.length > 0
				? periods.map((p) => `<code>${p.start}–${p.end}</code>`).join(' , ')
				: t('تنظیم نشده', 'نه دی ټاکل شوی', 'Not scheduled');
		const silentAnn = gen.silentModeAnnouncements !== false;

		const text =
			`🌙 <b>${t('ساعات سکوت و قفل اضطراری', 'د چوپتیا ساعتونه او بیړنی قلف', 'Quiet Hours & Emergency Lock')} — ${titleSafe}</b>\n\n` +
			`• ${t('قفل اضطراری کل گروه', 'د ګروپ بیړنی قلف', 'Emergency Group Lock')}: <b>${ctx.emergencyLock ? t('🔴 فعال', '🔴 فعال', '🔴 ACTIVE') : t('🟢 خاموش', '🟢 بند', '🟢 OFF')}</b>\n` +
			`• ${t('ساعات سکوت شبانه', 'د شپې چوپتیا', 'Quiet Hours')}: <b>${onOff(ctx.quietHoursActive, lang)}</b>\n` +
			`• ${t('بازه زمان‌بندی', 'مهال‌وېش', 'Schedule')}: ${schedStr}\n` +
			`• ${t('اطلاع‌رسانی شروع/پایان سکوت', 'د چوپتیا خبرتیا', 'Quiet Announcements')}: <b>${onOff(silentAnn, lang)}</b>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: ctx.emergencyLock
								? t('🔓 باز کردن قفل اضطراری', '🔓 بیړنی قلف خلاصول', '🔓 Disable Emergency Lock')
								: t('🔒 فعال‌سازی قفل اضطراری', '🔒 بیړنی قلف فعالول', '🔒 Enable Emergency Lock'),
							callback_data: cb('qh:emg'),
						},
					],
					[
						{
							text: `${ctx.quietHoursActive ? '🌙' : '⚪'} ${t('ساعات سکوت', 'چوپتیا ساعتونه', 'Quiet Hours')}`,
							callback_data: cb('qh:en'),
						},
						{
							text: `${silentAnn ? '🔔' : '🔕'} ${t('اعلان سکوت', 'اعلان', 'Announce')}`,
							callback_data: cb('qh:ann'),
						},
					],
					[
						{ text: '🕛 23:00–07:00', callback_data: cb('qh:p:23:07') },
						{ text: '🕛 00:00–08:00', callback_data: cb('qh:p:00:08') },
					],
					[
						{ text: '🕐 01:00–09:00', callback_data: cb('qh:p:01:09') },
						{
							text: t('🗑️ حذف زمان‌بندی', '🗑️ مهال‌وېش پاکول', '🗑️ Clear Schedule'),
							callback_data: cb('qh:p:clr'),
						},
					],
					backRow,
				],
			},
		};
	}

	// ── 6. GENERAL SETTINGS & LANGUAGE ──
	if (view === 'gen') {
		const botOn = gen.botEnabled !== false;
		const welOn = gen.welcomeMessage !== false;
		const warnOn = gen.warningMessage !== false;
		const hideJl = gen.hideJoinLeave !== false;
		const autoDel = gen.autoDeleteBot !== false;
		const delAdminCmd = gen.autoDeleteAdminCommands !== false;
		const inlineBtns = gen.inlineActionButtons !== false;
		const natCmds = gen.enablePersianNaturalCommands !== false;
		const pubRep = gen.publicReportCommand !== false;

		const text =
			`⚙️ <b>${t('تنظیمات عمومی ربات و زبان', 'د بوټ عمومي تنظیمات او ژبه', 'General Bot Settings & Language')} — ${titleSafe}</b>\n\n` +
			`• ${t('وضعیت کلی ربات', 'د بوټ حالت', 'Master Bot Switch')}: <b>${onOff(botOn, lang)}</b>\n` +
			`• ${t('زبان فعال گروه', 'د ګروپ ژبه', 'Group Language')}: <b>${lang.toUpperCase()}</b>\n` +
			`• ${t('منطقه زمانی', 'وخت‌سیمه', 'Timezone')}: <code>${escapeHtml(String(gen.timezone || 'Asia/Tehran'))}</code>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: `${botOn ? '🟢' : '🔴'} ${t('ربات فعال', 'بوټ فعال', 'Bot Active')}`,
							callback_data: cb('gn:t:bot'),
						},
						{
							text: `${welOn ? '✅' : '⚪'} ${t('خوش‌آمدگویی', 'ښه راغلاست', 'Welcome')}`,
							callback_data: cb('gn:t:wel'),
						},
					],
					[
						{
							text: `${warnOn ? '✅' : '⚪'} ${t('پیام اخطار', 'خبرداری پیغام', 'Warn Msg')}`,
							callback_data: cb('gn:t:wrn'),
						},
						{
							text: `${hideJl ? '✅' : '⚪'} ${t('حذف ورود/خروج', 'ننوتل/وتل حذف', 'Hide Join/Leave')}`,
							callback_data: cb('gn:t:hjl'),
						},
					],
					[
						{
							text: `${autoDel ? '✅' : '⚪'} ${t('حذف خودکار پیام ربات', 'اتومات حذف', 'Auto-Del Bot')}`,
							callback_data: cb('gn:t:adl'),
						},
						{
							text: `${delAdminCmd ? '✅' : '⚪'} ${t('حذف دستور ادمین', 'کمانډ حذف', 'Del Admin Cmd')}`,
							callback_data: cb('gn:t:dcm'),
						},
					],
					[
						{
							text: `${inlineBtns ? '✅' : '⚪'} ${t('دکمه‌های شیشه‌ای', 'شیشه‌يي تڼۍ', 'Inline Btns')}`,
							callback_data: cb('gn:t:ibn'),
						},
						{
							text: `${natCmds ? '✅' : '⚪'} ${t('دستورات فارسی/پشتو', 'طبيعي کمانډونه', 'Natural Cmds')}`,
							callback_data: cb('gn:t:nat'),
						},
					],
					[
						{
							text: `${pubRep ? '✅' : '⚪'} ${t('دستور گزارش اعضا', 'د غړو راپور', 'Member /report')}`,
							callback_data: cb('gn:t:rep'),
						},
					],
					[
						{ text: lang === 'fa' ? '• 🇮🇷 فارسی •' : '🇮🇷 فارسی', callback_data: cb('gn:lg:fa') },
						{ text: lang === 'en' ? '• 🇬🇧 EN •' : '🇬🇧 EN', callback_data: cb('gn:lg:en') },
						{ text: lang === 'ps' ? '• 🇦🇫 پښتو •' : '🇦🇫 پښتو', callback_data: cb('gn:lg:ps') },
					],
					[
						{ text: lang === 'ar' ? '• 🇸🇦 عربي •' : '🇸🇦 عربي', callback_data: cb('gn:lg:ar') },
						{ text: lang === 'ru' ? '• 🇷🇺 RU •' : '🇷🇺 RU', callback_data: cb('gn:lg:ru') },
						{ text: lang === 'tr' ? '• 🇹🇷 TR •' : '🇹🇷 TR', callback_data: cb('gn:lg:tr') },
					],
					backRow,
				],
			},
		};
	}

	// ── 7. CUSTOM TEXTS MANAGER ──
	if (view === 'txt') {
		const ct = full.custom_texts || {};
		const previewLine = (val?: string) => {
			const clean = String(val || '')
				.replace(/\s+/g, ' ')
				.trim();
			return clean
				? escapeHtml(clean.slice(0, 48) + (clean.length > 48 ? '…' : ''))
				: t('پیش‌فرض', 'اصلي', 'Default');
		};

		const text =
			`📝 <b>${t('مدیریت متن‌های سفارشی', 'د ځانګړو متنونو مدیریت', 'Custom Texts Manager')} — ${titleSafe}</b>\n\n` +
			`• 👋 ${t('خوش‌آمدگویی', 'ښه راغلاست', 'Welcome')}: <i>${previewLine(ct.welcomeText)}</i>\n` +
			`• ➕ ${t('ادشمار', 'اډشمېر', 'Add-Counter')}: <i>${previewLine(ct.addCounterText)}</i>\n` +
			`• 🎉 ${t('تبریک ادشمار', 'اډشمېر مبارکي', 'Add Complete')}: <i>${previewLine(ct.addCounterCompleteText)}</i>\n` +
			`• 🔒 ${t('اد اجباری', 'اجباري بلنه', 'Force Add')}: <i>${previewLine(ct.forceAddText)}</i>\n` +
			`• 📜 ${t('قوانین', 'قوانین', 'Rules')}: <i>${previewLine(ct.rulesText)}</i>\n\n` +
			`${t('روی هر متن بزنید تا متن جدید را همین‌جا در تلگرام ارسال و ذخیره کنید:', 'پر هر متن کلیک وکړئ ترڅو نوی متن همدلته ولېږئ او خوندي یې کړئ:', 'Select any message to edit it right here in Telegram:')}`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t('✏️ متن ادشمار', '✏️ اډشمېر متن', '✏️ Add-Counter Text'),
							callback_data: cb('pr:addCounterText'),
						},
						{
							text: t('🎉 متن تبریک ادشمار', '🎉 د مبارکۍ متن', '🎉 Complete Text'),
							callback_data: cb('pr:addCounterCompleteText'),
						},
					],
					[
						{
							text: t('🔒 متن اد اجباری', '🔒 اجباري بلنه متن', '🔒 Force Add Text'),
							callback_data: cb('pr:forceAddText'),
						},
						{
							text: t('📢 متن عضویت اجباری', '📢 جبري چینل متن', '📢 Force Join Text'),
							callback_data: cb('pr:forceJoinText'),
						},
					],
					[
						{
							text: t('👋 متن خوش‌آمدگویی', '👋 ښه راغلاست متن', '👋 Welcome Text'),
							callback_data: cb('pr:welcomeText'),
						},
						{
							text: t('⚠️ متن اخطار', '⚠️ خبرداری متن', '⚠️ Warning Text'),
							callback_data: cb('pr:warningText'),
						},
					],
					[
						{
							text: t('📜 متن قوانین گروه', '📜 د قوانینو متن', '📜 Group Rules Text'),
							callback_data: cb('pr:rulesText'),
						},
						{
							text: t('♻️ بازنشانی متن‌ها', '♻️ متنونه اصلي کول', '♻️ Reset Defaults'),
							callback_data: cb('v:txt_rst'),
						},
					],
					backRow,
				],
			},
		};
	}

	if (view === 'txt_rst') {
		const text =
			`⚠️ <b>${t('بازنشانی همه متن‌های سفارشی', 'ټول ځانګړي متنونه اصلي حالت ته راګرځول', 'Reset All Custom Texts')} — ${titleSafe}</b>\n\n` +
			`${t(
				'تمام متن‌های خوش‌آمدگویی، قوانین، اخطار، ادشمار و عضویت اجباری به حالت پیش‌فرض زبان گروه بازمی‌گردند. ادامه می‌دهید؟',
				'ټول ځانګړي متنونه به د ګروپ د ژبې اصلي حالت ته راوګرځي. ایا ډاډه یاست؟',
				'All custom texts (welcome, rules, warning, add-counter, mandatory) will be reset to defaults. Proceed?',
			)}`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t('✅ بله، بازنشانی شود', '✅ هو، راوګرځوه', '✅ Yes, Reset Texts'),
							callback_data: cb('tx:rstexec'),
						},
						{
							text: t('🔙 انصراف', '🔙 لغوه', '🔙 Cancel'),
							callback_data: cb('v:txt'),
						},
					],
				],
			},
		};
	}

	// ── 8. STATS & QUICK ADMIN TOOLS ──
	if (view === 'stats') {
		const an = ctx.analytics;
		const text =
			`📊 <b>${t('آمار زنده و ابزارهای مدیریت', 'ژوندۍ احصایې او مدیریتي وسایل', 'Live Stats & Admin Tools')} — ${titleSafe}</b>\n\n` +
			`• 💬 ${t('کل پیام‌ها', 'ټول پیغامونه', 'Total Messages')}: <b>${an.totalMessages}</b> (${t('امروز', 'نن', 'Today')}: ${an.todayMessages})\n` +
			`• 🛡️ ${t('اسپم/تخلف مسدودشده', 'بند شوي سپیمونه', 'Spam Blocked')}: <b>${an.spamBlocked}</b> (${t('امروز', 'نن', 'Today')}: ${an.todaySpam})\n` +
			`• ⚠️ ${t('اخطارها', 'خبرداري', 'Warnings')}: <b>${an.warningsIssued}</b> | 🔇 ${an.mutedUsers} | 🚫 ${an.bannedUsers}\n` +
			`• 👥 ${t('اعضای فعال', 'فعال غړي', 'Active Members')}: <b>${an.activeUsersCount}</b>\n` +
			`• ➕ ${t('کل ادهای ثبت‌شده', 'ثبت شوي اډونه', 'Recorded Adds')}: <b>${ctx.addCounterStats.totalGroupAdds}</b>\n` +
			`• 👑 ${t('تعداد ادمین‌های کش‌شده', 'اډمینان', 'Synced Admins')}: <b>${ctx.adminCount}</b>`;

		return {
			text,
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t('🔄 همگام‌سازی ادمین‌ها', '🔄 اډمینان تازه کول', '🔄 Sync Admins'),
							callback_data: cb('act:reload'),
						},
						{
							text: t('📜 ارسال قوانین در گروه', '📜 قوانین خپرول', '📜 Post Rules'),
							callback_data: cb('act:showrules'),
						},
					],
					[
						{
							text: t('🏆 ارسال جدول ادشمار', '🏆 اډشمېر جدول خپرول', '🏆 Post Top Adds'),
							callback_data: cb('act:posttop'),
						},
						{
							text: t('🧹 پاکسازی ۲۵ پیام', '🧹 ۲۵ پیغام پاکول', '🧹 Purge 25 Msgs'),
							callback_data: cb('act:purge25'),
						},
					],
					backRow,
				],
			},
		};
	}

	// ── 0. MAIN PANEL VIEW ──
	const activeLocksCount = PANEL_LOCK_ITEMS.filter((item) =>
		isLockEnabledInFull(cr, item.key, item.key === 'removeLinks' ? ctx.removeLinks : false),
	).length;
	const channelsCount = Array.isArray(mm.required_channels) ? mm.required_channels.length : 0;

	const headerTitle =
		lang === 'ps'
			? `🎛 <b>د چټک کنټرول شیشه‌يي پینل — ${titleSafe}</b>`
			: lang === 'fa'
				? `🎛 <b>پنل مدیریت سریع شیشه‌ای — ${titleSafe}</b>`
				: `🎛 <b>Quick Inline Control Panel — ${titleSafe}</b>`;

	const mainText =
		`${headerTitle}\n\n` +
		`• ${t('وضعیت ربات', 'د بوټ حالت', 'Bot Status')}: <b>${onOff(ctx.botEnabled, lang)}</b>\n` +
		`• ${t('قفل اضطراری', 'بیړنی قلف', 'Emergency Lock')}: <b>${ctx.emergencyLock ? t('🔴 فعال', '🔴 فعال', '🔴 Enabled') : t('🟢 غیرفعال', '🟢 غیرفعال', '🟢 Disabled')}</b>\n` +
		`• ${t('قفل‌های فعال', 'فعال قلفونه', 'Active Locks')}: <b>${activeLocksCount}/${PANEL_LOCK_ITEMS.length}</b> | ⚡ ${t('ضدفلود', 'فلډ ضد', 'Flood')}: <b>${ctx.floodLimit}/${ctx.floodWindowSec}s</b>\n` +
		`• ${t('ادشمار', 'اډشمېر', 'Add-Counter')}: <b>${onOff(ac.enabled, lang)}</b>${ac.requiredCount > 0 ? ` (${t('هدف', 'هدف', 'Target')}: ${ac.requiredCount})` : ''}${ac.requireTargetToChat ? ` • 🔒` : ''}\n` +
		`• ${t('ساعات سکوت', 'د شپې چوپتیا', 'Quiet Hours')}: <b>${ctx.quietHoursActive ? t('🌙 فعال', '🌙 فعال', '🌙 Active') : t('⚪ خاموش', '⚪ بند', '⚪ Off')}</b> | 📢 ${t('کانال اجباری', 'جبري چینل', 'Channels')}: <b>${channelsCount}</b>\n\n` +
		`${t(
			'👑 دسترسی انحصاری مالک و ادمین‌ها — بخش موردنظر را انتخاب کنید:',
			'👑 یوازې د مالک او اډمینانو لپاره — له لاندې تڼیو خپله برخه وټاکئ:',
			'👑 Owner & Admins Only — select any module to manage live:',
		)}`;

	const mainRows: PanelInlineButton[][] = [
		[
			{
				text: t(
					`🛡️ قفل‌های محتوا (${activeLocksCount})`,
					`🛡️ د محتوا قلفونه (${activeLocksCount})`,
					`🛡️ Content Locks (${activeLocksCount})`,
				),
				callback_data: cb('v:locks:1'),
			},
			{
				text: t('➕ ادشمار و دعوت', '➕ اډشمېر او بلنه', '➕ Add-Counter'),
				callback_data: cb('v:addc'),
			},
		],
		[
			{
				text: t('📢 عضویت اجباری و کپچا', '📢 جبري غړیتوب', '📢 Mandatory & Captcha'),
				callback_data: cb('v:mand'),
			},
			{
				text: t('⚡ ضدفلود و محدودیت', '⚡ فلډ ضد او حد', '⚡ Flood & Limits'),
				callback_data: cb('v:lim'),
			},
		],
		[
			{
				text: t('🌙 ساعات سکوت', '🌙 د چوپتیا ساعتونه', '🌙 Quiet Hours'),
				callback_data: cb('v:quiet'),
			},
			{
				text: t('⚙️ تنظیمات عمومی', '⚙️ عمومي تنظیمات', '⚙️ General Settings'),
				callback_data: cb('v:gen'),
			},
		],
		[
			{
				text: t('📝 متن‌های سفارشی', '📝 ځانګړي متنونه', '📝 Custom Texts'),
				callback_data: cb('v:txt'),
			},
			{
				text: t('📊 آمار و ابزارها', '📊 احصایې او وسایل', '📊 Stats & Tools'),
				callback_data: cb('v:stats'),
			},
		],
		[
			{
				text: ctx.emergencyLock
					? t('🔓 باز کردن قفل اضطراری گروه', '🔓 د بیړني قلف خلاصول', '🔓 Unlock Emergency Group')
					: t('🔒 قفل اضطراری کل گروه', '🔒 د ګروپ بیړنی قلف', '🔒 Emergency Lock Group'),
				callback_data: cb('qh:emg:main'),
			},
		],
		[
			buildMiniAppButton(
				ctx,
				t('📱 پنل پیشرفته مینی‌اپ', '📱 بشپړ مینی‌اپ پینل', '📱 Open Full Mini App'),
			),
		],
		[
			{
				text: t('🔄 همگام‌سازی ادمین', '🔄 اډمینان تازه کول', '🔄 Sync Admins'),
				callback_data: cb('act:reload'),
			},
			{
				text: t('❌ بستن پنل', '❌ پینل تړل', '❌ Close Panel'),
				callback_data: cb('close'),
			},
		],
	];

	return {
		text: mainText,
		reply_markup: { inline_keyboard: mainRows },
	};
}

export function buildPvGroupSelectorView(params: {
	lang: BotLang;
	groups: Array<{ chatId: number; groupId: string; title: string }>;
	miniAppUrl: string;
}): PanelRenderResult {
	const lang = resolveBotLang(params.lang);
	const t = (fa: string, ps: string, en: string) => pickLang(lang, fa, ps, en);

	if (params.groups.length === 0) {
		return {
			text: t(
				'📭 <b>هنوز هیچ گروه مدیریتی به حساب شما متصل نیست!</b>\n\nبرای شروع، ربات را به گروه خود اضافه و ادمین کنید، یا از مینی‌اپ یک ربات اختصاصی بسازید:',
				'📭 <b>تر اوسه کوم ګروپ ستاسو له حساب سره نه دی نښلول شوی!</b>\n\nد پیل لپاره بوټ خپل ګروپ ته ورګډ او اډمین کړئ یا له مینی‌اپ څخه خپل بوټ جوړ کړئ:',
				'📭 <b>No managed groups found for your account yet!</b>\n\nAdd the bot as an admin to your group, or create a dedicated bot in the Mini App:',
			),
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: t(
								'🚀 باز کردن مینی‌اپ MiniGuard',
								'🚀 MiniGuard مینی‌اپ خلاصول',
								'🚀 Open MiniGuard Mini App',
							),
							web_app: { url: params.miniAppUrl },
						},
					],
				],
			},
		};
	}

	const rows: PanelInlineButton[][] = params.groups.slice(0, 12).map((g) => [
		{
			text: `🎛 ${g.title.slice(0, 38)}`,
			callback_data: makeCb(g.chatId, 'v:main'),
		},
	]);

	rows.push([
		{
			text: t(
				'📱 باز کردن داشبورد کامل مینی‌اپ',
				'📱 بشپړ مینی‌اپ ډشبورډ خلاصول',
				'📱 Open Full Mini App',
			),
			web_app: { url: params.miniAppUrl },
		},
	]);

	return {
		text: t(
			`🎛 <b>گروه‌های تحت مدیریت شما (${params.groups.length})</b>\n\nگروه موردنظر را انتخاب کنید تا پنل تنظیمات شیشه‌ای آن همین‌جا در پیوی باز شود:`,
			`🎛 <b>ستاسو تر مدیریت لاندې ګروپونه (${params.groups.length})</b>\n\nد تنظیماتو د شیشه‌يي پینل د پرانیستلو لپاره خپل ګروپ وټاکئ:`,
			`🎛 <b>Your Managed Groups (${params.groups.length})</b>\n\nSelect a group below to open its full inline settings panel right here:`,
		),
		reply_markup: { inline_keyboard: rows },
	};
}

export function buildInteractivePromptMessage(params: {
	lang: BotLang;
	chatId: number;
	fieldKey: PromptFieldKey;
	groupTitle: string;
	currentValue?: string;
}): PanelRenderResult {
	const lang = resolveBotLang(params.lang);
	const t = (fa: string, ps: string, en: string) => pickLang(lang, fa, ps, en);
	const titleSafe = escapeHtml(params.groupTitle || 'Group');
	const cb = (act: string) => makeCb(params.chatId, act);

	const fieldTitles: Record<PromptFieldKey, string> = {
		welcomeText: t('متن خوش‌آمدگویی', 'د ښه راغلاست متن', 'Welcome Message'),
		warningText: t('متن اخطار تخلف', 'د خبرداري متن', 'Warning Message'),
		rulesText: t('متن قوانین گروه', 'د ګروپ قوانین', 'Group Rules Text'),
		addCounterText: t('متن پیشرفت ادشمار', 'د اډشمېر پرمختګ متن', 'Add-Counter Progress Text'),
		addCounterCompleteText: t(
			'متن تبریک تکمیل ادشمار',
			'د اډشمېر مبارکۍ متن',
			'Add-Counter Completion Text',
		),
		forceAddText: t('متن پیام اد اجباری', 'د اجباري بلنې متن', 'Force-Add Block Message'),
		forceJoinText: t(
			'متن پیام عضویت اجباری کانال',
			'د جبري چینل متن',
			'Force-Join Channel Message',
		),
		addChannel: t('افزودن کانال اجباری', 'اجباري چینل ورزیاتول', 'Add Required Channel'),
		addExempt: t('افزودن کاربر معاف (VIP)', 'معاف کاروونکی ورزیاتول', 'Add Exempt User (VIP)'),
		addWord: t('افزودن کلمه ممنوعه', 'ممنوعه کلمه ورزیاتول', 'Add Banned Keyword'),
	};

	const hintByField: Record<PromptFieldKey, string> = {
		welcomeText: t(
			'متغیرها: <code>{user}</code> <code>{mention}</code> <code>{group}</code> <code>{date}</code>',
			'متغیرونه: <code>{user}</code> <code>{mention}</code> <code>{group}</code> <code>{date}</code>',
			'Variables: <code>{user}</code> <code>{mention}</code> <code>{group}</code> <code>{date}</code>',
		),
		warningText: t(
			'متغیرها: <code>{user}</code> <code>{count}</code> <code>{threshold}</code> <code>{reason}</code>',
			'متغیرونه: <code>{user}</code> <code>{count}</code> <code>{threshold}</code> <code>{reason}</code>',
			'Variables: <code>{user}</code> <code>{count}</code> <code>{threshold}</code> <code>{reason}</code>',
		),
		rulesText: t(
			'متن قوانین گروه را ارسال کنید (پشتیبانی از <code>{group}</code>).',
			'د ګروپ د قوانینو متن ولېږئ (<code>{group}</code> ملاتړ کوي).',
			'Send the new group rules text (supports <code>{group}</code>).',
		),
		addCounterText: t(
			'متغیرها: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{target}</code> <code>{just_added}</code> <code>{added_users}</code> <code>{percent}</code> <code>{progress_bar}</code> <code>{rank}</code> <code>{total_group_adds}</code>',
			'متغیرونه: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{target}</code> <code>{just_added}</code> <code>{percent}</code> <code>{progress_bar}</code> <code>{rank}</code>',
			'Variables: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{target}</code> <code>{just_added}</code> <code>{added_users}</code> <code>{percent}</code> <code>{progress_bar}</code> <code>{rank}</code>',
		),
		addCounterCompleteText: t(
			'متغیرها: <code>{user}</code> <code>{added}</code> <code>{target}</code> <code>{rank}</code> <code>{group}</code>',
			'متغیرونه: <code>{user}</code> <code>{added}</code> <code>{target}</code> <code>{rank}</code> <code>{group}</code>',
			'Variables: <code>{user}</code> <code>{added}</code> <code>{target}</code> <code>{rank}</code> <code>{group}</code>',
		),
		forceAddText: t(
			'متغیرها: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{remainadd}</code> <code>{target}</code> <code>{number}</code>',
			'متغیرونه: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{remainadd}</code> <code>{target}</code> <code>{number}</code>',
			'Variables: <code>{user}</code> <code>{added}</code> <code>{remain}</code> <code>{remainadd}</code> <code>{target}</code> <code>{number}</code>',
		),
		forceJoinText: t(
			'متغیرها: <code>{user}</code> <code>{channel_names}</code> <code>{group}</code>',
			'متغیرونه: <code>{user}</code> <code>{channel_names}</code> <code>{group}</code>',
			'Variables: <code>{user}</code> <code>{channel_names}</code> <code>{group}</code>',
		),
		addChannel: t(
			'آیدی کانال را با @ ارسال کنید (مثال: <code>@MyChannel</code>). ربات باید ادمین آن کانال باشد.',
			'د چینل آیډي له @ سره ولېږئ (بېلګه: <code>@MyChannel</code>).',
			'Send the channel username with @ (e.g. <code>@MyChannel</code>). Bot must be admin in that channel.',
		),
		addExempt: t(
			'آیدی عددی یا یوزرنیم کاربر را ارسال کنید (مثال: <code>@username</code> یا <code>123456789</code>).',
			'د کاروونکي عددي آیډي یا کارن‌نوم ولېږئ (بېلګه: <code>@username</code> یا <code>123456789</code>).',
			'Send a numeric user ID or @username (e.g. <code>@username</code> or <code>123456789</code>).',
		),
		addWord: t(
			'کلمه یا عبارت ممنوعه را ارسال کنید (برای چند کلمه با ویرگول جدا کنید).',
			'ممنوعه کلمه یا عبارت ولېږئ (د څو کلمو لپاره یې په کامه جلا کړئ).',
			'Send the banned keyword(s) (comma-separated for multiple).',
		),
	};

	const currentPreview = params.currentValue
		? `\n📌 ${t('مقدار فعلی', 'اوسنی متن', 'Current')}: <code>${escapeHtml(params.currentValue.slice(0, 140))}</code>\n`
		: '\n';

	const text =
		`✏️ <b>${fieldTitles[params.fieldKey]} — ${titleSafe}</b>${currentPreview}\n` +
		`${hintByField[params.fieldKey]}\n\n` +
		`👇 ${t(
			'پیام جدید خود را در همین چت ارسال کنید (تا ۵ دقیقه معتبر است • برای لغو /cancel بفرستید):',
			'خپل نوی پیغام همدلته ولېږئ (تر ۵ دقیقو اعتبار لري • د لغوه کولو لپاره /cancel ولېږئ):',
			'Send your new text in this chat now (valid for 5 min • send /cancel to abort):',
		)}`;

	return {
		text,
		reply_markup: {
			inline_keyboard: [
				[
					{
						text: t('❌ لغو ویرایش و بازگشت', '❌ لغوه کول او ستنېدل', '❌ Cancel & Back'),
						callback_data: cb('pr:cancel'),
					},
				],
			],
		},
	};
}
