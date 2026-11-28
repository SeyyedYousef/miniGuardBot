import { useNavigate, useParams } from '@solidjs/router';
import { backButton } from '@tma.js/sdk-solid';
import {
	type Component,
	createResource,
	createSignal,
	For,
	onCleanup,
	onMount,
	Show,
} from 'solid-js';
import { createStore, reconcile } from 'solid-js/store';
import {
	type AddCounterConfig,
	type AddCounterLeaderboardEntry,
	groupApi,
} from '@/shared/api/bot-management.js';
import { isRtl, locale, t } from '@/shared/i18n/index.js';
import { haptic } from '@/shared/lib/haptic.js';
import { StringListField, ToggleSwitch } from '@/shared/ui/settings-controls.js';
import { showToast } from '@/shared/ui/toast.js';

const defaultAddCounterConfig: AddCounterConfig = {
	enabled: false,
	sendProgressMessage: true,
	sendCompletionMessage: true,
	requireTargetToChat: false,
	requiredCount: 0,
	preventDuplicateReadd: true,
	ignoreBots: true,
	countAdmins: true,
	countInviteLinks: false,
	autoDeleteSec: 45,
	resetPeriodDays: 0,
	leaderboardEnabled: true,
	exemptions: [],
};

export const AddCounterPage: Component = () => {
	const navigate = useNavigate();
	const params = useParams();

	const [isSaving, setIsSaving] = createSignal(false);
	const [isDirty, setIsDirty] = createSignal(false);
	const [settingsVersion, setSettingsVersion] = createSignal(1);
	const [isMutatingBoard, setIsMutatingBoard] = createSignal(false);
	const [showAdvanced, setShowAdvanced] = createSignal(false);
	const [selectedUserId, setSelectedUserId] = createSignal<number | null>(null);
	const [confirmResetAll, setConfirmResetAll] = createSignal(false);
	const [manualUserId, setManualUserId] = createSignal('');
	const [manualCount, setManualCount] = createSignal('1');

	const pick = (fa: string, ps: string, en: string) =>
		locale() === 'ps' ? ps : locale() === 'fa' ? fa : en;

	const [cfg, setCfg] = createStore<AddCounterConfig>({ ...defaultAddCounterConfig });
	const [stats, setStats] = createStore<{
		total_group_adds: number;
		tracked_users_count: number;
		completed_users_count: number;
		leaderboard: AddCounterLeaderboardEntry[];
	}>({
		total_group_adds: 0,
		tracked_users_count: 0,
		completed_users_count: 0,
		leaderboard: [],
	});

	const loadAll = async (groupId: string) => {
		const [settings, liveStats] = await Promise.all([
			groupApi.getSettings(groupId),
			groupApi.getAddCounterStats(groupId).catch(() => null),
		]);
		setSettingsVersion(settings.version || 1);
		const ac = ((settings as any).add_counter || {}) as Partial<AddCounterConfig>;
		const mm = (settings.mandatory_membership || {}) as Record<string, any>;
		setCfg(
			reconcile({
				enabled: Boolean(ac.enabled),
				sendProgressMessage: ac.sendProgressMessage !== false,
				sendCompletionMessage: ac.sendCompletionMessage !== false,
				requireTargetToChat:
					ac.requireTargetToChat !== undefined
						? Boolean(ac.requireTargetToChat)
						: Boolean(mm.forced_add_enabled),
				requiredCount: Number(ac.requiredCount ?? mm.forced_add_count ?? 0) || 0,
				preventDuplicateReadd: ac.preventDuplicateReadd !== false,
				ignoreBots: ac.ignoreBots !== false,
				countAdmins: ac.countAdmins !== false,
				countInviteLinks: Boolean(ac.countInviteLinks),
				autoDeleteSec: Math.max(0, Number(ac.autoDeleteSec ?? 45) || 0),
				resetPeriodDays: Math.max(0, Number(ac.resetPeriodDays ?? 0) || 0),
				leaderboardEnabled: ac.leaderboardEnabled !== false,
				exemptions: Array.isArray(ac.exemptions)
					? ac.exemptions
					: Array.isArray(mm.exemptions)
						? mm.exemptions
						: [],
			}),
		);
		if (liveStats) {
			setStats(
				reconcile({
					total_group_adds: liveStats.total_group_adds || 0,
					tracked_users_count: liveStats.tracked_users_count || 0,
					completed_users_count: liveStats.completed_users_count || 0,
					leaderboard: liveStats.leaderboard || [],
				}),
			);
		}
		setIsDirty(false);
		return settings;
	};

	const [resourceData, { refetch }] = createResource(() => params.id, loadAll);

	onMount(() => {
		try {
			backButton.show();
			const off = backButton.onClick(() => {
				haptic.impact('light');
				navigate(`/group/${params.id}`);
			});
			onCleanup(() => off());
		} catch {}
	});

	const updateCfg = <K extends keyof AddCounterConfig>(key: K, val: AddCounterConfig[K]) => {
		setCfg(key, val);
		setIsDirty(true);
	};

	const handleToggleForceAdd = (checked: boolean) => {
		setCfg('requireTargetToChat', checked);
		if (checked && cfg.requiredCount <= 0) {
			setCfg('requiredCount', 5);
		}
		setIsDirty(true);
	};

	const stepTarget = (delta: number) => {
		haptic.impact('light');
		const next = Math.max(0, Math.min(500, cfg.requiredCount + delta));
		updateCfg('requiredCount', next);
	};

	const handleSave = async () => {
		if (!isDirty() || isSaving()) return;
		haptic.notify('success');
		setIsSaving(true);
		try {
			const res = await groupApi.updateSettings(
				params.id,
				'add_counter',
				{ ...cfg },
				settingsVersion(),
			);
			setSettingsVersion(res.version);
			setIsDirty(false);
			showToast(t('common.settingsSaved'), 'success');
			await refetch();
		} catch {
			showToast(t('common.errorUpdateFailed'), 'error');
			haptic.notify('error');
		} finally {
			setIsSaving(false);
		}
	};

	const syncBoardMetrics = (nextBoard: AddCounterLeaderboardEntry[]) => {
		setStats('leaderboard', nextBoard);
		setStats('tracked_users_count', nextBoard.length);
		setStats('completed_users_count', nextBoard.filter((u) => u.targetCompleted).length);
	};

	const handleResetAll = async () => {
		if (!confirmResetAll()) {
			haptic.impact('light');
			setConfirmResetAll(true);
			setTimeout(() => setConfirmResetAll(false), 4000);
			return;
		}
		if (isMutatingBoard()) return;
		haptic.impact('medium');
		setConfirmResetAll(false);
		setIsMutatingBoard(true);
		try {
			const res = await groupApi.resetAddCounter(params.id);
			syncBoardMetrics(res.leaderboard || []);
			setStats('total_group_adds', res.total_group_adds || 0);
			setSelectedUserId(null);
			showToast(t('common.settingsSaved'), 'success');
		} catch {
			showToast(t('common.errorUpdateFailed'), 'error');
		} finally {
			setIsMutatingBoard(false);
		}
	};

	const handleResetUser = async (userId: number) => {
		if (isMutatingBoard()) return;
		haptic.impact('light');
		setIsMutatingBoard(true);
		try {
			const res = await groupApi.resetAddCounter(params.id, userId);
			syncBoardMetrics(res.leaderboard || []);
			setStats('total_group_adds', res.total_group_adds || 0);
			showToast(t('common.settingsSaved'), 'success');
		} catch {
			showToast(t('common.errorUpdateFailed'), 'error');
		} finally {
			setIsMutatingBoard(false);
		}
	};

	const handleAdjustDelta = async (entry: AddCounterLeaderboardEntry, delta: number) => {
		if (isMutatingBoard()) return;
		haptic.impact('light');
		setIsMutatingBoard(true);
		try {
			const res = await groupApi.adjustAddCounter(params.id, {
				userId: entry.userId,
				delta,
				name: entry.name,
				username: entry.username,
			});
			syncBoardMetrics(res.leaderboard || []);
			if (delta > 0) {
				setStats('total_group_adds', (stats.total_group_adds || 0) + delta);
			}
		} catch {
			showToast(t('common.errorUpdateFailed'), 'error');
		} finally {
			setIsMutatingBoard(false);
		}
	};

	const handleManualApply = async () => {
		const uid = Number(manualUserId().trim());
		const countVal = Math.max(0, Number(manualCount().trim()) || 0);
		if (!Number.isFinite(uid) || uid <= 0 || isMutatingBoard()) {
			haptic.notify('error');
			return;
		}
		haptic.impact('medium');
		setIsMutatingBoard(true);
		try {
			const res = await groupApi.adjustAddCounter(params.id, {
				userId: uid,
				count: countVal,
			});
			syncBoardMetrics(res.leaderboard || []);
			setManualUserId('');
			showToast(t('common.settingsSaved'), 'success');
		} catch {
			showToast(t('common.errorUpdateFailed'), 'error');
		} finally {
			setIsMutatingBoard(false);
		}
	};

	const CompactToggleRow = (props: {
		label: string;
		checked: boolean;
		onChange: (v: boolean) => void;
	}) => (
		<div class="tg-cell justify-between gap-3 py-2.5">
			<span class="text-[13.5px] font-medium text-[var(--tg-text)]">{props.label}</span>
			<ToggleSwitch checked={props.checked} onChange={props.onChange} />
		</div>
	);

	return (
		<div class="tg-canvas pb-28 flex flex-col font-sans select-none" dir={isRtl() ? 'rtl' : 'ltr'}>
			<header class="tg-header px-4 h-13 flex items-center justify-between gap-2">
				<div class="max-w-md mx-auto w-full flex items-center justify-between gap-2">
					<div class="flex items-center gap-2 min-w-0">
						<button
							type="button"
							onClick={() => {
								haptic.impact('light');
								navigate(`/group/${params.id}`);
							}}
							class="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--tg-link)] active:opacity-70 shrink-0"
						>
							<span class="material-symbols-outlined text-[22px] rtl:rotate-180">arrow_back</span>
						</button>
						<h1 class="text-[16px] font-bold text-[var(--tg-text)] truncate">
							{t('addCounterSettings.title')}
						</h1>
					</div>

					<Show when={isDirty()}>
						<button
							type="button"
							onClick={handleSave}
							disabled={isSaving()}
							class="h-8 px-3.5 rounded-lg bg-[var(--tg-button)] text-white text-[13px] font-semibold"
						>
							{isSaving() ? '...' : t('common.save')}
						</button>
					</Show>
				</div>
			</header>

			<Show
				when={!resourceData.loading}
				fallback={
					<div class="w-full max-w-md mx-auto p-4 flex flex-col gap-3">
						<div class="h-16 tg-section animate-pulse" />
						<div class="h-44 tg-section animate-pulse" />
					</div>
				}
			>
				<main class="w-full max-w-md mx-auto flex-1 flex flex-col px-4 pt-4 gap-4">
					{/* 1. Slim 3-Metric Telemetry Strip */}
					<div class="tg-section grid grid-cols-3 divide-x rtl:divide-x-reverse divide-[var(--tg-separator)] py-2.5">
						<div class="flex flex-col items-center justify-center text-center px-2">
							<span class="text-[17px] font-bold text-[var(--tg-button)] tabular-nums">
								{stats.total_group_adds}
							</span>
							<span class="text-[11px] text-[var(--tg-hint)]">
								{t('addCounterSettings.statsTotalAdds')}
							</span>
						</div>
						<div class="flex flex-col items-center justify-center text-center px-2">
							<span class="text-[17px] font-bold text-[var(--tg-text)] tabular-nums">
								{stats.tracked_users_count}
							</span>
							<span class="text-[11px] text-[var(--tg-hint)]">
								{t('addCounterSettings.statsTrackedUsers')}
							</span>
						</div>
						<div class="flex flex-col items-center justify-center text-center px-2">
							<span class="text-[17px] font-bold text-emerald-500 tabular-nums">
								{stats.completed_users_count}
							</span>
							<span class="text-[11px] text-[var(--tg-hint)]">
								{t('addCounterSettings.statsCompletedUsers')}
							</span>
						</div>
					</div>

					{/* 2. Core Minimal Controls Card */}
					<div class="tg-section flex flex-col divide-y divide-[var(--tg-separator)]">
						{/* Master Switch */}
						<div class="tg-cell justify-between gap-3 py-3.5">
							<div class="flex flex-col flex-1 min-w-0">
								<span class="text-[14.5px] font-semibold text-[var(--tg-text)]">
									{t('addCounterSettings.enabled')}
								</span>
								<span class="text-[12px] text-[var(--tg-hint)] mt-0.5 leading-snug">
									{pick(
										'ارسال خودکار پیام پیشرفت هنگام اد کردن عضو در گروه',
										'د غړي د ورګډولو پر مهال په ګروپ کې اتومات پیغام لېږل',
										'Automatically announce member adds in the group',
									)}
								</span>
							</div>
							<ToggleSwitch checked={cfg.enabled} onChange={(v) => updateCfg('enabled', v)} />
						</div>

						{/* Minimal Target Count Selector */}
						<div class="px-4 py-3.5 flex flex-col gap-3">
							<div class="flex items-center justify-between gap-2">
								<div class="flex flex-col min-w-0">
									<span class="text-[14px] font-medium text-[var(--tg-text)]">
										{t('addCounterSettings.requiredCount')}
									</span>
									<span class="text-[11.5px] text-[var(--tg-hint)]">
										{cfg.requiredCount === 0
											? pick(
													'حالت آزاد (شمارش بدون سقف)',
													'آزاد حالت (بې حده)',
													'Open mode (no cap)',
												)
											: pick(
													`هر عضو باید ${cfg.requiredCount} نفر اضافه کند`,
													`هر غړی باید ${cfg.requiredCount} کسان ورګډ کړي`,
													`Each member target: ${cfg.requiredCount}`,
												)}
									</span>
								</div>

								{/* Sleek Inline Stepper */}
								<div
									class="flex items-center gap-1 bg-[var(--tg-secondary-bg)] border border-[var(--tg-separator)] rounded-xl p-1 shrink-0"
									dir="ltr"
								>
									<button
										type="button"
										aria-label="decrease target"
										onClick={() => stepTarget(-1)}
										class="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--tg-text)] font-bold active:bg-[var(--tg-separator)]/50"
									>
										−
									</button>
									<span class="w-8 text-center text-[14px] font-bold text-[var(--tg-text)] tabular-nums">
										{cfg.requiredCount}
									</span>
									<button
										type="button"
										aria-label="increase target"
										onClick={() => stepTarget(1)}
										class="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--tg-text)] font-bold active:bg-[var(--tg-separator)]/50"
									>
										+
									</button>
								</div>
							</div>

							{/* Clean 1-Row Quick Presets */}
							<div class="grid grid-cols-5 gap-1.5">
								<For each={[0, 3, 5, 10, 20]}>
									{(preset) => (
										<button
											type="button"
											onClick={() => {
												haptic.impact('light');
												updateCfg('requiredCount', preset);
											}}
											class={`h-8 rounded-lg text-[12px] font-semibold transition-colors ${
												cfg.requiredCount === preset
													? 'bg-[var(--tg-button)] text-white'
													: 'bg-[var(--tg-secondary-bg)] text-[var(--tg-text)] border border-[var(--tg-separator)]'
											}`}
										>
											{preset === 0 ? pick('آزاد', 'آزاد', 'Open') : String(preset)}
										</button>
									)}
								</For>
							</div>
						</div>

						{/* Force Add to Chat */}
						<div class="tg-cell justify-between gap-3 py-3">
							<div class="flex flex-col flex-1 min-w-0">
								<span class="text-[14px] font-medium text-[var(--tg-text)]">
									{t('addCounterSettings.requireTargetToChat')}
								</span>
								<span class="text-[11.5px] text-[var(--tg-hint)] mt-0.5 leading-snug">
									{pick(
										'تا تکمیل هدف، پیام عضو در گروه حذف شود',
										'د هدف تر بشپړېدو د غړي پیغامونه حذف شي',
										'Block chatting until the target is completed',
									)}
								</span>
							</div>
							<ToggleSwitch checked={cfg.requireTargetToChat} onChange={handleToggleForceAdd} />
						</div>

						{/* Direct Link to Custom Texts */}
						<button
							type="button"
							onClick={() => {
								haptic.impact('light');
								navigate(`/group/${params.id}/settings/custom-texts`);
							}}
							class="tg-cell justify-between gap-3 py-3 text-start active:bg-[var(--tg-secondary-bg)]/60 transition-colors"
						>
							<div class="flex items-center gap-2.5 min-w-0">
								<span class="material-symbols-outlined text-[19px] text-[var(--tg-button)] shrink-0">
									edit_note
								</span>
								<span class="text-[14px] font-medium text-[var(--tg-link)] truncate">
									{t('addCounterSettings.editTemplatesBtn')}
								</span>
							</div>
							<span class="material-symbols-outlined text-[18px] text-[var(--tg-hint)] rtl:rotate-180 shrink-0">
								chevron_right
							</span>
						</button>
					</div>

					{/* 3. Clean Minimal Leaderboard Card */}
					<div class="tg-section flex flex-col">
						<div class="px-4 py-3 flex items-center justify-between border-b border-[var(--tg-separator)]">
							<span class="text-[13.5px] font-semibold text-[var(--tg-text)]">
								{t('addCounterSettings.leaderboardTitle')}
							</span>
							<Show when={stats.leaderboard.length > 0}>
								<button
									type="button"
									onClick={handleResetAll}
									disabled={isMutatingBoard()}
									class={`text-[11.5px] font-semibold active:opacity-70 ${
										confirmResetAll() ? 'text-red-500 underline' : 'text-[var(--tg-hint)]'
									}`}
								>
									{confirmResetAll()
										? pick('تأیید صفر کردن؟', 'تایید کوئ؟', 'Confirm reset?')
										: t('addCounterSettings.resetAllBtn')}
								</button>
							</Show>
						</div>

						<Show
							when={stats.leaderboard.length > 0}
							fallback={
								<div class="py-7 px-4 text-center text-[12.5px] text-[var(--tg-hint)]">
									{t('addCounterSettings.leaderboardEmpty')}
								</div>
							}
						>
							<div class="flex flex-col divide-y divide-[var(--tg-separator)]">
								<For each={stats.leaderboard}>
									{(entry, idx) => {
										const medal = () =>
											idx() === 0 ? '🥇' : idx() === 1 ? '🥈' : idx() === 2 ? '🥉' : `${idx() + 1}`;
										const isExpanded = () => selectedUserId() === entry.userId;
										const pct = () =>
											cfg.requiredCount > 0
												? Math.min(100, Math.round((entry.count / cfg.requiredCount) * 100))
												: 0;

										return (
											<div class="flex flex-col">
												<button
													type="button"
													onClick={() => {
														haptic.impact('light');
														setSelectedUserId((prev) =>
															prev === entry.userId ? null : entry.userId,
														);
													}}
													class="px-4 py-2.5 flex items-center justify-between gap-2.5 text-start active:bg-[var(--tg-secondary-bg)]/50 transition-colors"
												>
													<div class="flex items-center gap-2.5 min-w-0">
														<span class="w-6 text-center text-[13px] font-bold text-[var(--tg-hint)] shrink-0">
															{medal()}
														</span>
														<div class="flex flex-col min-w-0">
															<span class="text-[13.5px] font-medium text-[var(--tg-text)] truncate">
																{entry.name}
															</span>
															<Show when={cfg.requiredCount > 0}>
																<div class="w-24 h-1 rounded-full bg-[var(--tg-secondary-bg)] overflow-hidden mt-1">
																	<div
																		class={`h-full rounded-full ${
																			entry.targetCompleted
																				? 'bg-emerald-500'
																				: 'bg-[var(--tg-button)]'
																		}`}
																		style={{ width: `${pct()}%` }}
																	/>
																</div>
															</Show>
														</div>
													</div>

													<span
														class={`px-2 py-0.5 rounded-md text-[12px] font-bold tabular-nums shrink-0 ${
															entry.targetCompleted
																? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
																: 'bg-[var(--tg-secondary-bg)] text-[var(--tg-text)]'
														}`}
														dir="ltr"
													>
														{cfg.requiredCount > 0
															? `${entry.count}/${cfg.requiredCount}`
															: entry.count}
													</span>
												</button>

												{/* Tap row to reveal clean inline +/-/reset controls */}
												<Show when={isExpanded()}>
													<div class="px-4 pb-2.5 pt-1 flex items-center justify-end gap-1.5 bg-[var(--tg-secondary-bg)]/40">
														<button
															type="button"
															disabled={isMutatingBoard()}
															onClick={() => handleAdjustDelta(entry, -1)}
															class="h-7 px-3 rounded-lg bg-[var(--tg-section-bg)] border border-[var(--tg-separator)] text-[12px] font-bold text-[var(--tg-text)]"
														>
															−1
														</button>
														<button
															type="button"
															disabled={isMutatingBoard()}
															onClick={() => handleAdjustDelta(entry, 1)}
															class="h-7 px-3 rounded-lg bg-[var(--tg-button)] text-white text-[12px] font-bold"
														>
															+1
														</button>
														<button
															type="button"
															disabled={isMutatingBoard()}
															onClick={() => handleResetUser(entry.userId)}
															class="h-7 px-2.5 rounded-lg bg-red-500/10 text-red-500 text-[11.5px] font-semibold"
														>
															{pick('صفر', 'صفر', 'Reset')}
														</button>
													</div>
												</Show>
											</div>
										);
									}}
								</For>
							</div>
						</Show>
					</div>

					{/* 4. Collapsed Advanced Options Accordion (keeps main UI calm & clutter-free) */}
					<div class="tg-section flex flex-col">
						<button
							type="button"
							onClick={() => {
								haptic.impact('light');
								setShowAdvanced((v) => !v);
							}}
							class="px-4 py-3 flex items-center justify-between gap-2 text-start active:opacity-75"
						>
							<div class="flex items-center gap-2">
								<span class="material-symbols-outlined text-[18px] text-[var(--tg-hint)]">
									tune
								</span>
								<span class="text-[13.5px] font-medium text-[var(--tg-text)]">
									{pick('تنظیمات پیشرفته', 'پرمختللي تنظیمات', 'Advanced Settings')}
								</span>
							</div>
							<span
								class={`material-symbols-outlined text-[20px] text-[var(--tg-hint)] transition-transform ${
									showAdvanced() ? 'rotate-180' : ''
								}`}
							>
								expand_more
							</span>
						</button>

						<Show when={showAdvanced()}>
							<div class="flex flex-col divide-y divide-[var(--tg-separator)] border-t border-[var(--tg-separator)]">
								<CompactToggleRow
									label={t('addCounterSettings.sendProgressMessage')}
									checked={cfg.sendProgressMessage}
									onChange={(v) => updateCfg('sendProgressMessage', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.sendCompletionMessage')}
									checked={cfg.sendCompletionMessage}
									onChange={(v) => updateCfg('sendCompletionMessage', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.preventDuplicateReadd')}
									checked={cfg.preventDuplicateReadd}
									onChange={(v) => updateCfg('preventDuplicateReadd', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.ignoreBots')}
									checked={cfg.ignoreBots}
									onChange={(v) => updateCfg('ignoreBots', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.countAdmins')}
									checked={cfg.countAdmins}
									onChange={(v) => updateCfg('countAdmins', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.countInviteLinks')}
									checked={cfg.countInviteLinks}
									onChange={(v) => updateCfg('countInviteLinks', v)}
								/>
								<CompactToggleRow
									label={t('addCounterSettings.leaderboardEnabled')}
									checked={cfg.leaderboardEnabled}
									onChange={(v) => updateCfg('leaderboardEnabled', v)}
								/>

								{/* Auto-Delete Compact Pills */}
								<div class="px-4 py-3 flex flex-col gap-2">
									<span class="text-[13px] font-medium text-[var(--tg-text)]">
										{t('addCounterSettings.autoDeleteSec')}
									</span>
									<div class="grid grid-cols-5 gap-1.5">
										<For each={[0, 15, 45, 60, 120]}>
											{(sec) => (
												<button
													type="button"
													onClick={() => {
														haptic.impact('light');
														updateCfg('autoDeleteSec', sec);
													}}
													class={`h-7 rounded-lg text-[11.5px] font-semibold ${
														cfg.autoDeleteSec === sec
															? 'bg-[var(--tg-button)] text-white'
															: 'bg-[var(--tg-secondary-bg)] text-[var(--tg-text)] border border-[var(--tg-separator)]'
													}`}
												>
													{sec === 0 ? pick('دائم', 'دایم', 'Off') : `${sec}s`}
												</button>
											)}
										</For>
									</div>
								</div>

								{/* Reset Cycle Compact Pills */}
								<div class="px-4 py-3 flex flex-col gap-2">
									<span class="text-[13px] font-medium text-[var(--tg-text)]">
										{t('addCounterSettings.resetPeriodDays')}
									</span>
									<div class="grid grid-cols-3 gap-1.5">
										<For each={[0, 7, 30]}>
											{(days) => (
												<button
													type="button"
													onClick={() => {
														haptic.impact('light');
														updateCfg('resetPeriodDays', days);
													}}
													class={`h-7 rounded-lg text-[11.5px] font-semibold ${
														cfg.resetPeriodDays === days
															? 'bg-[var(--tg-button)] text-white'
															: 'bg-[var(--tg-secondary-bg)] text-[var(--tg-text)] border border-[var(--tg-separator)]'
													}`}
												>
													{days === 0
														? pick('دائمی', 'دایمي', 'Never')
														: days === 7
															? pick('هفتگی', 'اونیز', '7d')
															: pick('ماهانه', 'میاشتنی', '30d')}
												</button>
											)}
										</For>
									</div>
								</div>

								{/* Exemptions */}
								<div class="p-4">
									<StringListField
										label={t('addCounterSettings.exemptions')}
										description={t('addCounterSettings.exemptionsDesc')}
										items={cfg.exemptions}
										onAdd={(item) => updateCfg('exemptions', [...cfg.exemptions, item])}
										onRemove={(item) =>
											updateCfg(
												'exemptions',
												cfg.exemptions.filter((x) => x !== item),
											)
										}
										placeholder="@username"
									/>
								</div>

								{/* Manual Adjust by User ID */}
								<div class="px-4 py-3 flex flex-col gap-2">
									<span class="text-[12.5px] font-medium text-[var(--tg-hint)]">
										{t('addCounterSettings.manualAddUserTitle')}
									</span>
									<div class="flex items-center gap-2">
										<input
											type="number"
											inputmode="numeric"
											value={manualUserId()}
											onInput={(e) => setManualUserId(e.currentTarget.value)}
											placeholder={t('addCounterSettings.manualUserIdPlaceholder')}
											class="flex-1 h-9 rounded-lg bg-[var(--tg-secondary-bg)] border border-[var(--tg-separator)] px-2.5 text-[12.5px] text-[var(--tg-text)] focus:outline-none focus:border-[var(--tg-button)]"
										/>
										<input
											type="number"
											inputmode="numeric"
											min={0}
											value={manualCount()}
											onInput={(e) => setManualCount(e.currentTarget.value)}
											class="w-16 h-9 rounded-lg bg-[var(--tg-secondary-bg)] border border-[var(--tg-separator)] px-2 text-center text-[12.5px] text-[var(--tg-text)] focus:outline-none focus:border-[var(--tg-button)]"
										/>
										<button
											type="button"
											onClick={handleManualApply}
											disabled={isMutatingBoard()}
											class="h-9 px-3 rounded-lg bg-[var(--tg-button)] text-white text-[12px] font-semibold shrink-0"
										>
											{t('addCounterSettings.manualApplyBtn')}
										</button>
									</div>
								</div>

								{/* Compact Chat Commands Reference */}
								<div class="px-4 py-3 flex flex-wrap items-center gap-1.5" dir="ltr">
									<For each={['/myadds', '/topadds', '/setadds', '/resetadds']}>
										{(cmd) => (
											<code class="px-2 py-0.5 rounded-md bg-[var(--tg-secondary-bg)] border border-[var(--tg-separator)] text-[11px] font-mono text-[var(--tg-hint)]">
												{cmd}
											</code>
										)}
									</For>
								</div>
							</div>
						</Show>
					</div>
				</main>
			</Show>

			<Show when={isDirty()}>
				<div class="fixed bottom-0 inset-x-0 p-4 bg-[var(--tg-header-bg)] backdrop-blur-xl border-t border-[var(--tg-separator)] z-40">
					<div class="max-w-md mx-auto">
						<button
							type="button"
							onClick={handleSave}
							disabled={isSaving()}
							class="tg-btn-primary w-full h-11 text-[15px] flex items-center justify-center gap-2"
						>
							<span class="material-symbols-outlined text-[20px]">check</span>
							<span>{t('common.save')}</span>
						</button>
					</div>
				</div>
			</Show>
		</div>
	);
};
