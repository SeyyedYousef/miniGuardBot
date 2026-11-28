import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildInteractivePanelView, PANEL_LOCK_ITEMS } from './inline-panel.js';
import {
	adjustUserAddCount,
	clearRuntimeEdgeCaseCaches,
	getEffectiveAddCounterConfig,
	getGroupSettings,
	getUserAddCount,
	processTelegramUpdate,
	type StoredManagedBot,
	telegram,
} from './server.js';

function makeChildBot(chatId: number, ownerUserId: number): StoredManagedBot {
	const gid = String(Math.abs(chatId));
	return {
		id: `bot-${gid}`,
		owner_user_id: ownerUserId,
		bot_username: 'MyGuardChildBot',
		bot_name: 'My Guard Child Bot',
		bot_id: 999888777,
		bound_group_id: gid,
		group_id: gid,
		bound_group_title: 'Test VIP Group',
		bound_group_link: 'https://t.me/testvipgroup',
		status: 'active',
		managed_groups_count: 1,
		subscription_status: 'active',
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
	};
}

describe('MiniGuard Edge Cases, Private Chat (PV) & Full Interactive Glass Panel', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		clearRuntimeEdgeCaseCaches();
	});

	describe('1. Private Chat (PV / DM) Handling — Master Bot & Child Bot', () => {
		it('handles arbitrary messages, /help, /panel, PV throttle, and ignores bots/edits in Master Bot PV', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 100 } });

			// 1. Random message in Master Bot PV -> receives friendly localized guidance (not dead silence!)
			await processTelegramUpdate(
				{
					update_id: 1001,
					message: {
						message_id: 1,
						chat: { id: 50001, type: 'private' },
						from: { id: 50001, first_name: 'Reza', is_bot: false, language_code: 'fa' },
						text: 'سلام چطوری؟',
					},
				},
				'master_token',
			);
			expect(sendSpy).toHaveBeenCalledTimes(1);
			expect(String(sendSpy.mock.calls[0][1])).toContain('MiniGuard');

			// 2. Immediate spam message in PV within 3s -> throttled (no duplicate reply!)
			await processTelegramUpdate(
				{
					update_id: 1002,
					message: {
						message_id: 2,
						chat: { id: 50001, type: 'private' },
						from: { id: 50001, first_name: 'Reza', is_bot: false, language_code: 'fa' },
						text: 'تست دوم سریع',
					},
				},
				'master_token',
			);
			expect(sendSpy).toHaveBeenCalledTimes(1);

			// 3. Bot message in PV -> strictly ignored (anti bot-loop)
			await processTelegramUpdate(
				{
					update_id: 1003,
					message: {
						message_id: 3,
						chat: { id: 50002, type: 'private' },
						from: { id: 50002, first_name: 'OtherBot', is_bot: true },
						text: '/start',
					},
				},
				'master_token',
			);
			expect(sendSpy).toHaveBeenCalledTimes(1);

			// 4. Edited message in PV -> ignored (no duplicate /start)
			await processTelegramUpdate(
				{
					update_id: 1004,
					edited_message: {
						message_id: 4,
						chat: { id: 50001, type: 'private' },
						from: { id: 50001, first_name: 'Reza', is_bot: false, language_code: 'fa' },
						text: '/start',
					},
				},
				'master_token',
			);
			expect(sendSpy).toHaveBeenCalledTimes(1);

			// 5. Group-only command (/ban) in PV -> polite explanation
			await processTelegramUpdate(
				{
					update_id: 1005,
					message: {
						message_id: 5,
						chat: { id: 50001, type: 'private' },
						from: { id: 50001, first_name: 'Reza', is_bot: false, language_code: 'fa' },
						text: '/ban',
					},
				},
				'master_token',
			);
			expect(sendSpy).toHaveBeenCalledTimes(2);
			expect(String(sendSpy.mock.calls[1][1])).toContain('/panel');

			// 6. Admin with 2 managed groups sends `تنظیمات` in Master Bot PV -> receives group selector
			const g1 = getGroupSettings(-10077001, 'Alpha Group');
			g1.adminUserIds = [50009];
			const g2 = getGroupSettings(-10077002, 'Beta Group');
			g2.adminUserIds = [50009];

			await processTelegramUpdate(
				{
					update_id: 1006,
					message: {
						message_id: 6,
						chat: { id: 50009, type: 'private' },
						from: { id: 50009, first_name: 'Owner', is_bot: false, language_code: 'fa' },
						text: 'تنظیمات',
					},
				},
				'master_token',
			);
			const selectorCall = sendSpy.mock.calls.at(-1);
			expect(String(selectorCall?.[1])).toContain('گروه‌های تحت مدیریت شما');
			const selectorButtons = (selectorCall?.[2] as any)?.reply_markup?.inline_keyboard || [];
			const cbDatas = selectorButtons.flat().map((b: any) => b.callback_data);
			expect(cbDatas).toContain('ip:-10077001:v:main');
			expect(cbDatas).toContain('ip:-10077002:v:main');
		});

		it('enforces Owner/Admin RBAC in Child Bot PV while allowing members /myadds, /rules, and friendly fallback', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 200 } });
			vi.spyOn(telegram, 'getChatAdministrators').mockResolvedValue({
				ok: true,
				result: [{ user: { id: 70001, is_bot: false }, status: 'creator' }],
			});

			const chatId = -10077100;
			const settings = getGroupSettings(chatId, 'Test VIP Group');
			settings.adminUserIds = [70001];
			settings.creatorUserId = 70001;
			settings.fullSettings!.add_counter = {
				...getEffectiveAddCounterConfig(settings),
				enabled: true,
				requiredCount: 5,
			};
			adjustUserAddCount(settings, { userId: 70002, count: 3, name: 'RegularAli' });

			const childBot = makeChildBot(chatId, 70001);

			// 1. Regular member tries `تنظیمات` in Child Bot PV -> DENIED!
			await processTelegramUpdate(
				{
					update_id: 1101,
					message: {
						message_id: 10,
						chat: { id: 70002, type: 'private' },
						from: { id: 70002, first_name: 'RegularAli', is_bot: false, language_code: 'fa' },
						text: 'تنظیمات',
					},
				},
				'child_token',
				childBot,
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('دسترسی غیرمجاز');

			// 2. Regular member asks `/myadds` in Child Bot PV -> sees personal add progress privately!
			await processTelegramUpdate(
				{
					update_id: 1102,
					message: {
						message_id: 11,
						chat: { id: 70002, type: 'private' },
						from: { id: 70002, first_name: 'RegularAli', is_bot: false, language_code: 'fa' },
						text: '/myadds',
					},
				},
				'child_token',
				childBot,
			);
			const myAddsMsg = String(sendSpy.mock.calls.at(-1)?.[1]);
			expect(myAddsMsg).toContain('3');
			expect(myAddsMsg).toContain('5');

			// 3. Regular member sends random text in Child Bot PV -> polite info + group link
			await processTelegramUpdate(
				{
					update_id: 1103,
					message: {
						message_id: 12,
						chat: { id: 70002, type: 'private' },
						from: { id: 70002, first_name: 'RegularAli', is_bot: false, language_code: 'fa' },
						text: 'سلام میشه منو ادمین کنی؟',
					},
				},
				'child_token',
				childBot,
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('Test VIP Group');

			// 4. Owner/Admin sends `تنظیمات` in Child Bot PV -> opens Full Glass Panel with web_app button!
			await processTelegramUpdate(
				{
					update_id: 1104,
					message: {
						message_id: 13,
						chat: { id: 70001, type: 'private' },
						from: { id: 70001, first_name: 'GroupOwner', is_bot: false, language_code: 'fa' },
						text: 'تنظیمات',
					},
				},
				'child_token',
				childBot,
			);
			const adminPanelCall = sendSpy.mock.calls.at(-1);
			expect(String(adminPanelCall?.[1])).toContain('پنل مدیریت سریع شیشه‌ای');
			const pvButtons = ((adminPanelCall?.[2] as any)?.reply_markup?.inline_keyboard || []).flat();
			expect(pvButtons.some((b: any) => Boolean(b.web_app?.url))).toBe(true);
		});
	});

	describe('2. Full In-Chat Interactive Glass Settings Panel & Strict RBAC', () => {
		it('keeps every callback_data <= 64 bytes and NEVER puts web_app buttons in group chats', () => {
			const chatId = -100999888777666;
			const settings = getGroupSettings(chatId, 'Mega Group');
			const baseSnap = {
				chatId,
				groupId: settings.groupId,
				chatTitle: settings.chatTitle,
				lang: 'fa' as const,
				inPrivateChat: false,
				miniAppUrl: 'https://guard.example.com',
				botUsername: 'MiniGuardBot',
				adminCount: 2,
				botEnabled: true,
				emergencyLock: false,
				removeLinks: true,
				floodLimit: 5,
				floodWindowSec: 5,
				quietHoursActive: false,
				fullSettings: settings.fullSettings!,
				addCounterCfg: getEffectiveAddCounterConfig(settings),
				addCounterStats: {
					totalGroupAdds: 12,
					trackedUsers: 3,
					completedUsers: 1,
					leaderboard: [{ userId: 1, name: 'Ali', count: 6 }],
				},
				analytics: {
					totalMessages: 50,
					spamBlocked: 4,
					warningsIssued: 2,
					mutedUsers: 1,
					bannedUsers: 0,
					activeUsersCount: 5,
					todayMessages: 10,
					todaySpam: 1,
				},
			};

			const views = [
				'main',
				'locks:1',
				'locks:2',
				'locks:3',
				'addc',
				'addc_adv',
				'ac_top',
				'ac_rst',
				'mand',
				'lim',
				'quiet',
				'gen',
				'txt',
				'txt_rst',
				'stats',
			];
			for (const v of views) {
				const rendered = buildInteractivePanelView(baseSnap, v);
				const flatBtns = rendered.reply_markup.inline_keyboard.flat();
				expect(flatBtns.length).toBeGreaterThan(0);
				for (const btn of flatBtns) {
					// In group chats, Telegram forbids web_app buttons (400 BUTTON_TYPE_INVALID)!
					expect(
						btn.web_app,
						`Forbidden web_app button found in group view "${v}"`,
					).toBeUndefined();
					if (btn.callback_data) {
						expect(
							Buffer.byteLength(btn.callback_data, 'utf8'),
							`callback_data exceeds 64 bytes: ${btn.callback_data}`,
						).toBeLessThanOrEqual(64);
					}
				}
			}
		});

		it('blocks non-admins from opening `تنظیمات` or clicking ANY glass button, while letting admins configure locks, add-counter, limits, quiet hours, and custom texts live', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 300 } });
			const editSpy = vi.spyOn(telegram, 'editMessageText').mockResolvedValue({ ok: true });
			const answerSpy = vi.spyOn(telegram, 'answerCallbackQuery').mockResolvedValue({ ok: true });
			const delSpy = vi.spyOn(telegram, 'deleteMessage').mockResolvedValue({ ok: true });
			vi.spyOn(telegram, 'getChatAdministrators').mockResolvedValue({
				ok: true,
				result: [{ user: { id: 80001, is_bot: false }, status: 'creator' }],
			});

			const chatId = -10077200;
			const settings = getGroupSettings(chatId, 'Glass Panel Group');
			settings.adminUserIds = [80001];
			settings.creatorUserId = 80001;

			// 1. Non-admin sends `تنظیمات` -> denied cleanly (no panel keyboard sent!)
			await processTelegramUpdate(
				{
					update_id: 2001,
					message: {
						message_id: 20,
						chat: { id: chatId, type: 'supergroup', title: 'Glass Panel Group' },
						from: { id: 80099, first_name: 'Member', is_bot: false, language_code: 'fa' },
						text: 'تنظیمات',
					},
				},
				'tok',
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('فقط مالک و ادمین');

			// 2. Non-admin clicks a glass panel button -> RBAC popup alert (showAlert = true), zero mutations!
			const beforeLinks = settings.removeLinks;
			await processTelegramUpdate(
				{
					update_id: 2002,
					callback_query: {
						id: 'cb-non-admin',
						from: { id: 80099, first_name: 'Member', language_code: 'fa' },
						message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
						data: `ip:${chatId}:lk:lnk:1`,
					},
				},
				'tok',
			);
			expect(answerSpy).toHaveBeenCalledWith(
				'cb-non-admin',
				expect.stringContaining('غیرمجاز'),
				true,
				'tok',
			);
			expect(editSpy).not.toHaveBeenCalled();
			expect(settings.removeLinks).toBe(beforeLinks);

			// 3. Admin sends `تنظیمات` -> opens interactive glass panel!
			await processTelegramUpdate(
				{
					update_id: 2003,
					message: {
						message_id: 21,
						chat: { id: chatId, type: 'supergroup', title: 'Glass Panel Group' },
						from: { id: 80001, first_name: 'Owner', is_bot: false, language_code: 'fa' },
						text: 'تنظیمات',
					},
				},
				'tok',
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('پنل مدیریت سریع شیشه‌ای');

			// 4. Admin toggles Link Lock via glass button -> updates BOTH fullSettings AND runtime settings + calls editMessageText!
			await processTelegramUpdate(
				{
					update_id: 2004,
					callback_query: {
						id: 'cb-lk',
						from: { id: 80001, first_name: 'Owner', language_code: 'fa' },
						message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
						data: `ip:${chatId}:lk:lnk:1`,
					},
				},
				'tok',
			);
			expect(settings.removeLinks).toBe(!beforeLinks);
			expect(settings.fullSettings!.content_restrictions.removeLinks.enabled).toBe(!beforeLinks);
			expect(editSpy).toHaveBeenCalled();

			// 5. Admin toggles bulk Lock All Media (`lkb:media:1`) -> locks every media rule!
			await processTelegramUpdate(
				{
					update_id: 2005,
					callback_query: {
						id: 'cb-media',
						from: { id: 80001, first_name: 'Owner', language_code: 'fa' },
						message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
						data: `ip:${chatId}:lkb:media:1`,
					},
				},
				'tok',
			);
			for (const item of PANEL_LOCK_ITEMS.filter((i) => i.isMedia)) {
				expect(settings.fullSettings!.content_restrictions[item.key].enabled).toBe(true);
			}

			// 6. Admin enables Add-Counter + sets target to 7 + turns on Force-Add via glass buttons
			for (const act of ['ac:t:en', 'ac:set:7', 'ac:t:req']) {
				await processTelegramUpdate(
					{
						update_id: 2010,
						callback_query: {
							id: `cb-${act}`,
							from: { id: 80001, first_name: 'Owner', language_code: 'fa' },
							message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
							data: `ip:${chatId}:${act}`,
						},
					},
					'tok',
				);
			}
			const acAfter = getEffectiveAddCounterConfig(settings);
			expect(acAfter.enabled).toBe(true);
			expect(acAfter.requiredCount).toBe(7);
			expect(acAfter.requireTargetToChat).toBe(true);
			expect(settings.fullSettings!.mandatory_membership.forced_add_count).toBe(7);

			// 7. Admin edits Add-Counter custom text directly in Telegram via interactive prompt!
			await processTelegramUpdate(
				{
					update_id: 2020,
					callback_query: {
						id: 'cb-pr-ac',
						from: { id: 80001, first_name: 'Owner', language_code: 'fa' },
						message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
						data: `ip:${chatId}:pr:addCounterText`,
					},
				},
				'tok',
			);

			// Non-admin sending a message must NOT hijack Admin's prompt!
			await processTelegramUpdate(
				{
					update_id: 2021,
					message: {
						message_id: 25,
						chat: { id: chatId, type: 'supergroup', title: 'Glass Panel Group' },
						from: { id: 80099, first_name: 'Member', is_bot: false },
						text: 'HACKED TEXT',
					},
				},
				'tok',
			);
			expect(settings.fullSettings!.custom_texts.addCounterText).not.toBe('HACKED TEXT');

			// Admin sends the actual new custom text -> saved immediately!
			await processTelegramUpdate(
				{
					update_id: 2022,
					message: {
						message_id: 26,
						chat: { id: chatId, type: 'supergroup', title: 'Glass Panel Group' },
						from: { id: 80001, first_name: 'Owner', is_bot: false },
						text: 'شما تا الان {added} نفر از {target} نفر اضافه کردید (مانده: {remain})',
					},
				},
				'tok',
			);
			expect(settings.fullSettings!.custom_texts.addCounterText).toBe(
				'شما تا الان {added} نفر از {target} نفر اضافه کردید (مانده: {remain})',
			);

			// 8. Admin closes panel -> deletes panel message cleanly
			await processTelegramUpdate(
				{
					update_id: 2023,
					callback_query: {
						id: 'cb-close',
						from: { id: 80001, first_name: 'Owner', language_code: 'fa' },
						message: { message_id: 300, chat: { id: chatId, type: 'supergroup' } },
						data: `ip:${chatId}:close`,
					},
				},
				'tok',
			);
			expect(delSpy).toHaveBeenCalledWith(chatId, 300, 'tok');
		});
	});

	describe('3. Critical Real-World Telegram Edge Cases', () => {
		it('recognizes Anonymous Group Admins, bypasses Linked Channel Auto-Forwards, and blocks Anti-Coup admin bans', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 400 } });
			const delSpy = vi.spyOn(telegram, 'deleteMessage').mockResolvedValue({ ok: true });
			const banSpy = vi.spyOn(telegram, 'banChatMember').mockResolvedValue({ ok: true });

			const chatId = -10077300;
			const settings = getGroupSettings(chatId, 'Edge Case Group');
			settings.adminUserIds = [90001, 90002];
			settings.creatorUserId = 90001;
			settings.removeLinks = true;
			settings.fullSettings!.content_restrictions.removeLinks.enabled = true;
			settings.fullSettings!.content_restrictions.blockChannelForwards.enabled = true;

			// 1. Anonymous Admin (`sender_chat.id === chatId`) opens `تنظیمات` -> ALLOWED!
			await processTelegramUpdate(
				{
					update_id: 3001,
					message: {
						message_id: 31,
						chat: { id: chatId, type: 'supergroup', title: 'Edge Case Group' },
						from: { id: 1087968824, is_bot: true, first_name: 'Group' },
						sender_chat: { id: chatId, type: 'supergroup', title: 'Edge Case Group' },
						text: 'تنظیمات',
					},
				},
				'tok',
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('پنل مدیریت سریع شیشه‌ای');

			// 2. Linked Channel Automatic Forward with link -> NEVER deleted!
			delSpy.mockClear();
			await processTelegramUpdate(
				{
					update_id: 3002,
					message: {
						message_id: 32,
						chat: { id: chatId, type: 'supergroup', title: 'Edge Case Group' },
						from: { id: 777000, is_bot: false, first_name: 'Telegram' },
						is_automatic_forward: true,
						text: 'Official Channel Post https://example.com',
					},
				},
				'tok',
			);
			expect(delSpy).not.toHaveBeenCalled();

			// 3. Anti-Coup: Admin 90002 tries to `بن` Owner 90001 -> BLOCKED!
			await processTelegramUpdate(
				{
					update_id: 3003,
					message: {
						message_id: 33,
						chat: { id: chatId, type: 'supergroup', title: 'Edge Case Group' },
						from: { id: 90002, first_name: 'SubAdmin', is_bot: false },
						text: 'بن',
						reply_to_message: {
							message_id: 30,
							from: { id: 90001, first_name: 'Owner' },
						},
					},
				},
				'tok',
			);
			expect(banSpy).not.toHaveBeenCalled();
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('عملیات متوقف شد');
		});

		it('handles botEnabled=false without locking out admins, catches edited spam without re-running commands, and fixes /purge batch deletion', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 500 } });
			const delSpy = vi.spyOn(telegram, 'deleteMessage').mockResolvedValue({ ok: true });
			const batchDelSpy = vi.spyOn(telegram, 'deleteMessages').mockResolvedValue({ ok: true });

			const chatId = -10077400;
			const settings = getGroupSettings(chatId, 'Power Group');
			settings.adminUserIds = [91001];
			settings.fullSettings!.general.botEnabled = false;

			// 1. Even with botEnabled=false, Admin can STILL send `تنظیمات` to re-enable the bot!
			await processTelegramUpdate(
				{
					update_id: 3101,
					message: {
						message_id: 40,
						chat: { id: chatId, type: 'supergroup', title: 'Power Group' },
						from: { id: 91001, first_name: 'Admin', is_bot: false },
						text: 'تنظیمات',
					},
				},
				'tok',
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('پنل مدیریت سریع شیشه‌ای');

			// Re-enable bot
			settings.fullSettings!.general.botEnabled = true;

			// 2. Edited message containing a link from regular member IS deleted by firewall
			await processTelegramUpdate(
				{
					update_id: 3102,
					edited_message: {
						message_id: 41,
						chat: { id: chatId, type: 'supergroup', title: 'Power Group' },
						from: { id: 91099, first_name: 'SneakyUser', is_bot: false },
						text: 'Edited spam https://evil.example.com',
						entities: [{ type: 'url', offset: 12, length: 24 }],
					},
				},
				'tok',
			);
			expect(delSpy).toHaveBeenCalledWith(chatId, 41, 'tok');

			// 3. Edited message containing `/purge 10` from admin does NOT trigger batch delete!
			await processTelegramUpdate(
				{
					update_id: 3103,
					edited_message: {
						message_id: 42,
						chat: { id: chatId, type: 'supergroup', title: 'Power Group' },
						from: { id: 91001, first_name: 'Admin', is_bot: false },
						text: '/purge 10',
					},
				},
				'tok',
			);
			expect(batchDelSpy).not.toHaveBeenCalled();

			// 4. Fresh `/purge 5` works cleanly via batch `deleteMessages` with zero ReferenceError!
			await processTelegramUpdate(
				{
					update_id: 3104,
					message: {
						message_id: 50,
						chat: { id: chatId, type: 'supergroup', title: 'Power Group' },
						from: { id: 91001, first_name: 'Admin', is_bot: false },
						text: '/purge 5',
					},
				},
				'tok',
			);
			expect(batchDelSpy).toHaveBeenCalledWith(chatId, [49, 48, 47, 46, 45], 'tok');
		});

		it('handles supergroup migration, 1-Bot-1-Group leaveChat, permission downgrade alert, live admin sync, and channel_post panel RBAC', async () => {
			const sendSpy = vi
				.spyOn(telegram, 'sendMessage')
				.mockResolvedValue({ ok: true, result: { message_id: 600 } });
			const leaveSpy = vi.spyOn(telegram, 'leaveChat').mockResolvedValue({ ok: true });
			const answerSpy = vi.spyOn(telegram, 'answerCallbackQuery').mockResolvedValue({ ok: true });
			vi.spyOn(telegram, 'deleteMessage').mockResolvedValue({ ok: true });
			vi.spyOn(telegram, 'getChatAdministrators').mockResolvedValue({
				ok: true,
				result: [{ user: { id: 95001, is_bot: false }, status: 'creator' }],
			});

			// 1. Atomic Supergroup Migration (`migrate_to_chat_id`)
			const oldChatId = -555001;
			const newChatId = -100555001;
			const oldSettings = getGroupSettings(oldChatId, 'Migrating Group');
			oldSettings.adminUserIds = [95001];
			adjustUserAddCount(oldSettings, { userId: 95055, count: 8, name: 'TopInviter' });

			await processTelegramUpdate(
				{
					update_id: 4001,
					message: {
						message_id: 60,
						chat: { id: oldChatId, type: 'group', title: 'Migrating Group' },
						migrate_to_chat_id: newChatId,
					},
				},
				'tok',
			);
			expect(getUserAddCount(getGroupSettings(newChatId), 95055)).toBe(8);
			expect(getGroupSettings(newChatId).adminUserIds).toContain(95001);

			// 2. Unauthorized 2nd group join for bound child bot -> instant leaveChat!
			const boundBot = makeChildBot(newChatId, 95001);
			await processTelegramUpdate(
				{
					update_id: 4002,
					my_chat_member: {
						chat: { id: -100999111, type: 'supergroup', title: 'Unauthorized Group' },
						from: { id: 12345, language_code: 'fa' },
						old_chat_member: { status: 'left' },
						new_chat_member: { status: 'member' },
					},
				},
				'child_tok',
				boundBot,
			);
			expect(leaveSpy).toHaveBeenCalledWith(-100999111, 'child_tok');

			// 3. Permission downgrade while already in group -> alerts owner in PM, does NOT re-spam 4 onboarding msgs!
			sendSpy.mockClear();
			const permSettings = getGroupSettings(newChatId);
			permSettings.creatorUserId = 95001;
			await processTelegramUpdate(
				{
					update_id: 4003,
					my_chat_member: {
						chat: { id: newChatId, type: 'supergroup', title: 'Migrating Group' },
						from: { id: 95002, language_code: 'fa' },
						old_chat_member: { status: 'administrator', can_delete_messages: true },
						new_chat_member: { status: 'administrator', can_delete_messages: false },
					},
				},
				'child_tok',
				boundBot,
			);
			expect(sendSpy).toHaveBeenCalledTimes(1);
			expect(sendSpy.mock.calls[0][0]).toBe(95001);
			expect(String(sendSpy.mock.calls[0][1])).toContain('کاهش دسترسی');

			// 4. Live Admin Promotion & Demotion via `chat_member`
			await processTelegramUpdate(
				{
					update_id: 4004,
					chat_member: {
						chat: { id: newChatId, type: 'supergroup', title: 'Migrating Group' },
						old_chat_member: { status: 'member', user: { id: 95088, is_bot: false } },
						new_chat_member: { status: 'administrator', user: { id: 95088, is_bot: false } },
					},
				},
				'tok',
			);
			expect(getGroupSettings(newChatId).adminUserIds).toContain(95088);

			await processTelegramUpdate(
				{
					update_id: 4005,
					chat_member: {
						chat: { id: newChatId, type: 'supergroup', title: 'Migrating Group' },
						old_chat_member: { status: 'administrator', user: { id: 95088, is_bot: false } },
						new_chat_member: { status: 'member', user: { id: 95088, is_bot: false } },
					},
				},
				'tok',
			);
			expect(getGroupSettings(newChatId).adminUserIds).not.toContain(95088);

			// 5. Channel Post `تنظیمات` opens glass panel; subscriber clicking button is blocked by RBAC!
			const channelId = -100888000;
			sendSpy.mockClear();
			await processTelegramUpdate(
				{
					update_id: 4006,
					channel_post: {
						message_id: 70,
						chat: { id: channelId, type: 'channel', title: 'Official News Channel' },
						text: 'تنظیمات',
					},
				},
				'tok',
			);
			expect(String(sendSpy.mock.calls.at(-1)?.[1])).toContain('پنل مدیریت سریع شیشه‌ای');

			// Regular subscriber (not 95001) clicks a button in channel -> DENIED!
			await processTelegramUpdate(
				{
					update_id: 4007,
					callback_query: {
						id: 'cb-ch-sub',
						from: { id: 44444, first_name: 'Subscriber', language_code: 'fa' },
						message: { message_id: 600, chat: { id: channelId, type: 'channel' } },
						data: `ip:${channelId}:v:locks:1`,
					},
				},
				'tok',
			);
			expect(answerSpy).toHaveBeenCalledWith(
				'cb-ch-sub',
				expect.stringContaining('غیرمجاز'),
				true,
				'tok',
			);
		});
	});
});
