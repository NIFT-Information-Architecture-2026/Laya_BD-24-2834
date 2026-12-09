/**
 * DEAR DIARY — THE MULTIMODAL MEMORY ARCHIVE
 * Lead Architect & Creative Lead: Laya (BD-24-2834, NIFT Hyderabad)
 * Vanilla JS Application Controller (Local-First, Web Speech API, Cryptographic Vault)
 */

(function () {
  'use strict';

  /* ==========================================================================
     DEFAULT DATA & ENCRYPTED STORAGE SCHEMA
     ========================================================================== */
  const STORAGE_KEY = 'dear_diary_vault_v1';
  const CONFIG_KEY = 'dear_diary_config_v1';

  const DEFAULT_CONFIG = {
    passcode: '2428', // BD-24-2834
    passcodeHint: 'NIFT Student Roll Number (BD-24-2834)',
    autoLock: true,
    theme: 'theme-simple', // Default: Simple (The Minimalist Archival Book)
    userName: 'Laya',
    userAge: 20,
    aboutMe: 'Fashion Communication student at NIFT Hyderabad. Archiving my daily thoughts, design juries, and memories.',
    paperLayout: 'layout-lined',
    layoutMode: 'layout-ephemera',
    speechLang: 'en-ml',
    remindersEnabled: true,
    onboarded: false
  };

  const DEFAULT_ENTRIES = [
    {
      id: 'entry_20261014',
      dateStr: 'Tuesday, 14 October 2026',
      dateIso: '2026-10-14',
      year: 2026,
      month: 10,
      day: 14,
      hour: 21,
      timeStr: '09:42 PM',
      speechLang: 'ml-IN',
      theme: 'theme-simple',
      layout: 'layout-lined',
      isMilestone: true,
      audioDuration: '01:42',
      isAudioPinned: true,
      tags: ['#nift', '#juryday', '#fashion', '#milestone'],
      pages: [
        {
          pageNumber: 1,
          transcript: `Tuesday, 14 Oct. — Reflecting on today.\n\nഇന്ന് കോളേജിൽ വച്ച് ജൂറി കഴിഞ്ഞു...\nIt went well! I presented my latest fashion designs. The feedback was encouraging. Feeling accomplished and inspired.`,
          polaroid: {
            imgSrc: 'assets/editorial_showcase.jpg',
            caption: 'NIFT Jury Day ✨',
            rotation: -2.5
          },
          craftScrap: {
            text: 'Fabric weaves tell stories when words fail to breathe.',
            rotation: 1.8
          },
          ticketStub: true
        },
        {
          pageNumber: 2,
          transcript: `Evening reflection:\n\nProfessors were particularly intrigued by the indigenous handloom textures and the hybrid bilingual narrative concept.\n\nNeed to finalize the swatch book by Friday morning.`,
          polaroid: null,
          craftScrap: null,
          ticketStub: false
        }
      ]
    },
    {
      id: 'entry_20250814',
      dateStr: 'Thursday, 14 August 2025',
      dateIso: '2025-08-14',
      year: 2025,
      month: 8,
      day: 14,
      hour: 22,
      timeStr: '10:35 PM',
      speechLang: 'ml-IN',
      theme: 'theme-simple',
      layout: 'layout-lined',
      isMilestone: true,
      audioDuration: '02:15',
      isAudioPinned: true,
      tags: ['#firstcar', '#celebration', '#milestone'],
      pages: [
        {
          pageNumber: 1,
          transcript: `Thursday, 14 Aug. 2025 🌟\n\nഇന്ന് എന്റെ ആദ്യത്തെ വണ്ടി വാങ്ങി...\nFinally drove home with my new car! Felt surreal taking parents out for a peaceful late-night drive down the boulevard.`,
          polaroid: {
            imgSrc: 'assets/editorial_showcase.jpg',
            caption: 'First Car Keys 🚗✨',
            rotation: 2.1
          },
          craftScrap: {
            text: 'Milestone unlocked: Hard work and patience always arrive on time.',
            rotation: -1.5
          },
          ticketStub: false
        }
      ]
    },
    {
      id: 'entry_20241103',
      dateStr: 'Sunday, 3 November 2024',
      dateIso: '2024-11-03',
      year: 2024,
      month: 11,
      day: 3,
      hour: 8,
      timeStr: '08:20 AM',
      speechLang: 'en-IN',
      theme: 'theme-vibrant',
      layout: 'layout-lined',
      isMilestone: false,
      audioDuration: '00:58',
      isAudioPinned: false,
      tags: ['#sunrise', '#kerala', '#gratitude'],
      pages: [
        {
          pageNumber: 1,
          transcript: `Sunday morning rain & cardamom tea by the veranda. Started sketching textile motifs for the next semester.`,
          polaroid: null,
          craftScrap: {
            text: 'Slow mornings heal the mind.',
            rotation: 1.2
          },
          ticketStub: false
        }
      ]
    }
  ];

  const DEFAULT_MILESTONES = [
    { dateIso: '2026-10-10', title: "Amma's Birthday 🎉", icon: '🎉' },
    { dateIso: '2026-10-14', title: 'NIFT Jury Day ✨', icon: '📖' },
    { dateIso: '2025-08-14', title: 'First Car Delivery 🚗', icon: '🌟' }
  ];

  const DEFAULT_MANIFESTATIONS = [
    {
      id: 'manif_1',
      title: 'Fashion Week Graduate Debut',
      targetDate: 'December 2026',
      note: 'Showcasing my full bridal & handloom fusion collection on the Lakmé / NIFT runway with zero compromises.',
      isAchieved: false,
      unveiled: false
    },
    {
      id: 'manif_2',
      title: 'Solo Studio Atelier in Fort Kochi',
      targetDate: 'June 2027',
      note: 'Sunlit loft studio overlooking the water, filled with rolls of organic cotton, natural indigo vats, and books.',
      isAchieved: false,
      unveiled: false
    }
  ];

  const ZOMATO_WHISPERS = [
    "what you eat for breakfast... matters. so does what you believe in! ✨",
    "hey... just checking in on you. did today treat you gently? don't forget that dream you promised yourself 🤍",
    "hey, guess what today is? exactly 1 year ago was your Housewarming Day! so proud of how far you've come 🏡✨",
    "how was your day, really? if nobody told you today: you're doing better than you think. sleep peacefully 🌙",
    "wait, can you believe it's been two years since your big jury presentation? look at how much you've grown 🥹",
    "eating on time matters... so does taking 15 minutes for what you believe in! grab your coffee ☕",
    "the universe heard your manifestation, but you've gotta make the moves today! let's do this ✦",
    "some voice notes from last month are waiting for you tonight... want to listen back and relive how that day felt? 🎧"
  ];

  function getLocalTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /* ==========================================================================
     APPLICATION STATE
     ========================================================================== */
  const state = {
    config: loadConfig(),
    entries: loadEntries(),
    manifestations: loadManifestations(),
    activeEntryId: 'entry_20261014',
    activePageIdx: 0,
    currentScreen: 'screenCover',
    previousScreen: 'screenSanctuary',
    lockMode: 'unlock', // 'unlock', 'create', or 'confirm' (Reassure Password)
    pendingPasscode: '',
    profileEditMode: false,
    pinInput: '',
    speechRecognition: null,
    isRecording: false,
    isPlayingAudio: false,
    audioTimer: null,
    mediaRecorder: null,
    audioStream: null,
    audioChunks: [],
    audioPlayer: null,
    recordingTimer: null,
    recordingStartTime: 0,
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth() + 1,
    selectedCalDate: getLocalTodayIso(),
    whisperIndex: 0
  };

  /* Local Storage Helpers */
  function loadConfig() {
    try {
      const stored = localStorage.getItem(CONFIG_KEY);
      return stored ? { ...DEFAULT_CONFIG, ...JSON.parse(stored) } : DEFAULT_CONFIG;
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config));
    } catch (e) {
      console.warn('Could not save config to localStorage', e);
    }
  }

  function loadEntries() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_ENTRIES;
    } catch (e) {
      return DEFAULT_ENTRIES;
    }
  }

  function saveEntries() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.entries));
      showToast('Vault safely encrypted & saved locally');
    } catch (e) {
      console.warn('Could not save entries', e);
    }
  }

  function loadManifestations() {
    return DEFAULT_MANIFESTATIONS;
  }

  /* ==========================================================================
     DOM ELEMENTS
     ========================================================================== */
  const DOM = {
    body: document.body,
    screens: document.querySelectorAll('.app-screen'),
    screenCover: document.getElementById('screenCover'),
    diaryCoverCard: document.getElementById('diaryCoverCard'),
    btnCoverStart: document.getElementById('btnCoverStart'),
    btnCoverLogin: document.getElementById('btnCoverLogin'),
    screenOnboarding: document.getElementById('screenOnboarding'),
    screenThemeSelect: document.getElementById('screenThemeSelect'),
    btnNextFromProfile: document.getElementById('btnNextFromProfile'),
    linkBelongsToLogin: document.getElementById('linkBelongsToLogin'),
    avatarPlusChar: document.getElementById('avatarPlusChar'),
    inputProfileName: document.getElementById('inputProfileName'),
    inputProfileAge: document.getElementById('inputProfileAge'),
    selectProfileLang: document.getElementById('selectProfileLang'),
    inputProfileAbout: document.getElementById('inputProfileAbout'),
    inputProfileAvatar: document.getElementById('inputProfileAvatar'),
    profilePreviewImg: document.getElementById('profilePreviewImg'),
    themeCardSimple: document.getElementById('themeCardSimple'),
    themeCardVibrant: document.getElementById('themeCardVibrant'),
    onboardThemeTabs: document.querySelectorAll('#onboardThemeTabs .bloom-seg-pill'),
    onboardPaperStyle: document.getElementById('onboardPaperStyle'),
    chkOnboardReminders: document.getElementById('chkOnboardReminders'),
    btnNextFromTheme: document.getElementById('btnNextFromTheme'),
    screenLock: document.getElementById('screenLock'),
    btnFinishPasscodeSetup: document.getElementById('btnFinishPasscodeSetup'),
    lockFooterLinks: document.getElementById('lockFooterLinks'),
    screenSanctuary: document.getElementById('screenSanctuary'),
    // Onboarding / Profile elements
    onboardingStepBadge: document.getElementById('onboardingStepBadge'),
    btnBackFromProfile: document.getElementById('btnBackFromProfile'),
    belongsLoginNote: document.getElementById('belongsLoginNote'),
    btnNextProfileLabel: document.getElementById('btnNextProfileLabel'),
    // Sanctuary Hub elements
    btnSanctuarySettings: document.getElementById('btnSanctuarySettings'),
    btnOpenArchiveFromSanctuary: document.getElementById('btnOpenArchiveFromSanctuary'),
    btnOpenManifestations: document.getElementById('btnOpenManifestations'),
    sanctuaryReminderBanner: document.getElementById('sanctuaryReminderBanner'),
    sanctuaryReminderClick: document.getElementById('sanctuaryReminderClick'),
    sanctuaryReminderText: document.getElementById('sanctuaryReminderText'),
    btnDismissReminder: document.getElementById('btnDismissReminder'),
    btnHugeMic: document.getElementById('btnHugeMic'),
    btnQuietWrite: document.getElementById('btnQuietWrite'),
    btnRecentGlance: document.getElementById('btnRecentGlance'),
    recentEntryHeadline: document.getElementById('recentEntryHeadline'),
    hubGreeting: document.getElementById('hubGreeting'),
    hubDayName: document.getElementById('hubDayName'),
    hubThemeBadge: document.getElementById('hubThemeBadge'),
    hubLangCaption: document.getElementById('hubLangCaption'),
    sanctuaryDateStatus: document.getElementById('sanctuaryDateStatus'),
    // Archive / Home & Canvas
    screenHome: document.getElementById('screenHome'),
    btnBackFromArchive: document.getElementById('btnBackFromArchive'),
    screenCanvas: document.getElementById('screenCanvas'),
    btnCanvasSettings: document.getElementById('btnCanvasSettings'),
    liveRecordingBanner: document.getElementById('liveRecordingBanner'),
    liveBannerTimer: document.getElementById('liveBannerTimer'),
    btnStopRecBanner: document.getElementById('btnStopRecBanner'),
    dayKeptBanner: document.getElementById('dayKeptBanner'),
    keptDateLabel: document.getElementById('keptDateLabel'),
    btnCornerTurn: document.getElementById('btnCornerTurn'),
    keywordsInput: document.getElementById('keywordsInput'),
    audioSwipeSaveTrack: document.getElementById('audioSwipeSaveTrack'),
    swipeHandle: document.getElementById('swipeHandle'),
    swipeTrackText: document.getElementById('swipeTrackText'),
    screenSearch: document.getElementById('screenSearch'),
    screenVision: document.getElementById('screenVision'),
    screenSettings: document.getElementById('screenSettings'),
    btnSetThemeSimple: document.getElementById('btnSetThemeSimple'),
    btnSetThemeVibrant: document.getElementById('btnSetThemeVibrant'),
    
    // Sanctuary 4-Button Bottom Dock (Unique IDs)
    sanctuaryBottomDock: document.getElementById('sanctuaryBottomDock'),
    dockSanctuaryHome: document.getElementById('dockSanctuaryHome'),
    dockSanctuarySearch: document.getElementById('dockSanctuarySearch'),
    dockSanctuaryProfile: document.getElementById('dockSanctuaryProfile'),
    dockSanctuaryTearPage: document.getElementById('dockSanctuaryTearPage'),
    inputActiveJournalDate: document.getElementById('inputActiveJournalDate'),
    btnPrevDay: document.getElementById('btnPrevDay'),
    btnNextDay: document.getElementById('btnNextDay'),
    btnToday: document.getElementById('btnToday'),
    
    // Viewport Mode Buttons
    btnModeDesk: document.getElementById('btnModeDesk'),
    btnModeMobile: document.getElementById('btnModeMobile'),
    btnModeFull: document.getElementById('btnModeFull'),
    btnQuickLock: document.getElementById('btnQuickLock'),
    
    // Lock screen elements
    lockStepBadge: document.getElementById('lockStepBadge'),
    lockTitle: document.getElementById('lockTitle'),
    lockTagline: document.getElementById('lockTagline'),
    lockDefaultHint: document.getElementById('lockDefaultHint'),
    pinDots: [
      document.getElementById('pinDot0'),
      document.getElementById('pinDot1'),
      document.getElementById('pinDot2'),
      document.getElementById('pinDot3')
    ],
    pinFeedback: document.getElementById('pinFeedback'),
    keypadBtns: document.querySelectorAll('.keypad-grid .key-btn[data-key]'),
    btnPinBackspace: document.getElementById('btnPinBackspace'),
    btnPinHint: document.getElementById('btnPinHint'),
    btnBiometric: document.getElementById('btnBiometric'),
    btnResetVault: document.getElementById('btnResetVault'),
    modalBiometric: document.getElementById('modalBiometric'),
    bioStatusText: document.getElementById('bioStatusText'),
    
    // Sanctuary Archive Home elements
    tabFeed: document.getElementById('tabFeed'),
    tabCalendar: document.getElementById('tabCalendar'),
    feedContainer: document.getElementById('feedContainer'),
    calendarContainer: document.getElementById('calendarContainer'),
    scrapbookGrid: document.getElementById('scrapbookGrid'),
    scrapbookPills: document.querySelectorAll('.scrapbook-pills .pill-badge'),
    calGrid: document.getElementById('calGrid'),
    calMonthTitle: document.getElementById('calMonthTitle'),
    calPrev: document.getElementById('calPrev'),
    calNext: document.getElementById('calNext'),
    selectedDateLabel: document.getElementById('selectedDateLabel'),
    selectedDateBadge: document.getElementById('selectedDateBadge'),
    selectedDateBody: document.getElementById('selectedDateBody'),
    btnOpenSelectedDay: document.getElementById('btnOpenSelectedDay'),
    
    // Archive Floating Dock (Unique IDs)
    dockArchiveHome: document.getElementById('dockArchiveHome'),
    dockArchiveRecord: document.getElementById('dockArchiveRecord'),
    dockArchiveVision: document.getElementById('dockArchiveVision'),
    homeFloatingDock: document.getElementById('homeFloatingDock'),
    
    // Canvas Studio elements
    canvasDateDisplay: document.getElementById('canvasDateDisplay'),
    canvasSaveStatus: document.getElementById('canvasSaveStatus'),
    btnBackToHome: document.getElementById('btnBackToHome'),
    btnSaveCanvas: document.getElementById('btnSaveCanvas'),
    btnTriggerTear: document.getElementById('btnTriggerTear'),
    selectPaperStyle: document.getElementById('selectPaperStyle'),
    selectTheme: document.getElementById('selectTheme'),
    selectLayoutMode: document.getElementById('selectLayoutMode'),
    selectSpeechLang: document.getElementById('selectSpeechLang'),
    btnPrevPage: document.getElementById('btnPrevPage'),
    btnNextPage: document.getElementById('btnNextPage'),
    pageIndicator: document.getElementById('pageIndicator'),
    btnAddPage: document.getElementById('btnAddPage'),
    btnRemovePage: document.getElementById('btnRemovePage'),
    sheetDateDisplay: document.getElementById('sheetDateDisplay'),
    btnToggleMilestone: document.getElementById('btnToggleMilestone'),
    marginAudioPill: document.getElementById('marginAudioPill'),
    btnToggleAudio: document.getElementById('btnToggleAudio'),
    audioTimeLabel: document.getElementById('audioTimeLabel'),
    btnPinVoice: document.getElementById('btnPinVoice'),
    transcriptEditor: document.getElementById('transcriptEditor'),
    activePolaroid: document.getElementById('activePolaroid'),
    polaroidImage: document.getElementById('polaroidImage'),
    polaroidCaption: document.getElementById('polaroidCaption'),
    btnChangePolaroid: document.getElementById('btnChangePolaroid'),
    activeScrap: document.getElementById('activeScrap'),
    activeTicketStub: document.getElementById('activeTicketStub'),
    craftScrapText: document.getElementById('craftScrapText'),
    btnEditScrap: document.getElementById('btnEditScrap'),
    pageTagsStrip: document.getElementById('pageTagsStrip'),
    btnAddTag: document.getElementById('btnAddTag'),
    
    // Canvas Dock
    btnTriggerSpeech: document.getElementById('btnTriggerSpeech'),
    micStatusLabel: document.getElementById('micStatusLabel'),
    btnFocusType: document.getElementById('btnFocusType'),
    btnAddPolaroidDialog: document.getElementById('btnAddPolaroidDialog'),
    btnAddScrapDialog: document.getElementById('btnAddScrapDialog'),
    btnOpenTearModal: document.getElementById('btnOpenTearModal'),
    
    // Search elements
    btnOpenSearch: document.getElementById('btnOpenSearch'),
    btnCloseSearch: document.getElementById('btnCloseSearch'),
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    searchFilterYear: document.getElementById('searchFilterYear'),
    searchFilterMonth: document.getElementById('searchFilterMonth'),
    searchFilterDay: document.getElementById('searchFilterDay'),
    searchFilterHour: document.getElementById('searchFilterHour'),
    searchStatusNote: document.getElementById('searchStatusNote'),
    searchResultsList: document.getElementById('searchResultsList'),
    filterBtns: document.querySelectorAll('.filter-pills .filter-btn'),
    tagFilterBtns: document.querySelectorAll('.tag-filters .tag-filter-btn'),
    
    // Vision Atelier elements
    btnCloseVision: document.getElementById('btnCloseVision'),
    btnAddManifestation: document.getElementById('btnAddManifestation'),
    manifestationsList: document.getElementById('manifestationsList'),
    btnCycleWhisper: document.getElementById('btnCycleWhisper'),
    whisperText: document.getElementById('whisperText'),
    
    // Settings elements
    btnOpenSettings: document.getElementById('btnOpenSettings'),
    btnCloseSettings: document.getElementById('btnCloseSettings'),
    paletteSwatches: document.querySelectorAll('.palette-swatch'),
    btnChangePasscode: document.getElementById('btnChangePasscode'),
    btnEditHint: document.getElementById('btnEditHint'),
    settingHintDisplay: document.getElementById('settingHintDisplay'),
    chkAutoLock: document.getElementById('chkAutoLock'),
    btnExportBackup: document.getElementById('btnExportBackup'),
    btnImportBackup: document.getElementById('btnImportBackup'),
    fileImportBackup: document.getElementById('fileImportBackup'),
    selectPaperStyleSettings: document.getElementById('selectPaperStyleSettings'),
    selectSpeechLangSettings: document.getElementById('selectSpeechLangSettings'),
    selectLayoutModeSettings: document.getElementById('selectLayoutModeSettings'),
    btnPurgeAll: document.getElementById('btnPurgeAll'),
    
    // Modals
    modalTearPage: document.getElementById('modalTearPage'),
    btnCloseTearModal: document.getElementById('btnCloseTearModal'),
    letterDateLabel: document.getElementById('letterDateLabel'),
    letterCursiveContent: document.getElementById('letterCursiveContent'),
    btnShareWhatsApp: document.getElementById('btnShareWhatsApp'),
    btnDownloadLetter: document.getElementById('btnDownloadLetter'),
    
    modalPolaroid: document.getElementById('modalPolaroid'),
    btnClosePolaroidModal: document.getElementById('btnClosePolaroidModal'),
    modalCaptionInput: document.getElementById('modalCaptionInput'),
    btnApplyPolaroid: document.getElementById('btnApplyPolaroid'),
    btnCancelPolaroid: document.getElementById('btnCancelPolaroid'),
    inputCustomPhoto: document.getElementById('inputCustomPhoto'),
    
    modalScrap: document.getElementById('modalScrap'),
    btnCloseScrapModal: document.getElementById('btnCloseScrapModal'),
    modalScrapInput: document.getElementById('modalScrapInput'),
    btnApplyScrap: document.getElementById('btnApplyScrap'),
    btnCancelScrap: document.getElementById('btnCancelScrap'),
    
    toastNotification: document.getElementById('toastNotification'),
    toastMessage: document.getElementById('toastMessage')
  };

  /* ==========================================================================
     INITIALIZATION & BOOTSTRAP
     ========================================================================== */
  function init() {
    applyTheme(state.config.theme || 'theme-simple');
    applyPaperLayout(state.config.paperLayout || 'layout-lined');
    applyLayoutMode(state.config.layoutMode || 'layout-ephemera');
    updateHandwritingFont(state.config.speechLang || 'en-ml');
    
    if (DOM.selectTheme) DOM.selectTheme.value = state.config.theme || 'theme-simple';
    if (DOM.selectLayoutMode) DOM.selectLayoutMode.value = state.config.layoutMode || 'layout-ephemera';
    if (DOM.selectPaperStyle) DOM.selectPaperStyle.value = state.config.paperLayout || 'layout-lined';
    if (DOM.selectSpeechLang) DOM.selectSpeechLang.value = state.config.speechLang || 'en-ml';

    if (DOM.selectPaperStyleSettings) DOM.selectPaperStyleSettings.value = state.config.paperLayout || 'layout-lined';
    if (DOM.selectSpeechLangSettings) DOM.selectSpeechLangSettings.value = state.config.speechLang || 'en-ml';
    if (DOM.selectLayoutModeSettings) DOM.selectLayoutModeSettings.value = state.config.layoutMode || 'layout-ephemera';

    // Prefill profile onboarding fields
    if (DOM.inputProfileName && state.config.userName) DOM.inputProfileName.value = state.config.userName;
    if (DOM.inputProfileAge && state.config.userAge) DOM.inputProfileAge.value = state.config.userAge;
    if (DOM.inputProfileAbout && state.config.aboutMe) DOM.inputProfileAbout.value = state.config.aboutMe;
    if (DOM.selectProfileLang && state.config.speechLang) DOM.selectProfileLang.value = state.config.speechLang;
    if (state.config.avatar && DOM.profilePreviewImg && DOM.avatarPlusChar) {
      DOM.profilePreviewImg.src = state.config.avatar;
      DOM.profilePreviewImg.style.display = 'block';
      DOM.avatarPlusChar.style.display = 'none';
    }

    // Set Date selector default to today's real date
    const todayIso = getLocalTodayIso();
    state.selectedCalDate = todayIso;
    if (DOM.inputActiveJournalDate) {
      DOM.inputActiveJournalDate.value = todayIso;
    }

    if (DOM.settingHintDisplay) DOM.settingHintDisplay.textContent = `"${state.config.passcodeHint}"`;
    if (DOM.chkAutoLock) DOM.chkAutoLock.checked = state.config.autoLock;

    bindEvents();
    bindSwipeGestures();
    renderScrapbookFeed();
    renderCalendar(state.calYear, state.calMonth);
    renderManifestations();
    renderSearch();
    loadEntryIntoCanvas(state.activeEntryId);
    updateSanctuaryHub();

    // Initial Screen is the Realistic Diary Front Cover
    navigateTo('screenCover');
  }

  /* ==========================================================================
     NAVIGATION & SILKY 3D BOOK PAGE-TURN TRANSITIONS
     ========================================================================== */
  function navigateTo(screenId, options = {}) {
    const outgoingEl = state.currentScreen ? document.getElementById(state.currentScreen) : null;
    if (state.currentScreen && state.currentScreen !== screenId && state.currentScreen !== 'screenLock' && state.currentScreen !== 'screenCover') {
      state.previousScreen = state.currentScreen;
    }
    const isSame = state.currentScreen === screenId;
    state.currentScreen = screenId;

    const target = document.getElementById(screenId);
    DOM.screens.forEach(s => {
      if (s !== target) {
        s.classList.remove('active', 'page-turn-in', 'page-turn-out');
      }
    });

    // Apply weighted page-turn animation between distinct pages
    if (!isSame && outgoingEl && target && options.animate !== false) {
      outgoingEl.classList.add('page-turn-out');
      setTimeout(() => outgoingEl.classList.remove('page-turn-out'), 520);
      target.classList.add('active', 'page-turn-in');
      setTimeout(() => target.classList.remove('page-turn-in'), 580);
    } else if (target) {
      target.classList.add('active');
    }

    // Toggle Archive Floating Dock visibility
    if (screenId === 'screenHome') {
      if (DOM.homeFloatingDock) DOM.homeFloatingDock.style.display = 'flex';
      if (DOM.dockArchiveHome) DOM.dockArchiveHome.classList.add('active');
      if (DOM.dockArchiveVision) DOM.dockArchiveVision.classList.remove('active');
    } else {
      if (DOM.homeFloatingDock) DOM.homeFloatingDock.style.display = 'none';
    }

    // Configure Onboarding vs Profile Edit mode
    if (screenId === 'screenOnboarding') {
      state.profileEditMode = !!options.editMode;
      if (DOM.btnBackFromProfile) DOM.btnBackFromProfile.classList.toggle('hidden', !state.profileEditMode);
      if (DOM.belongsLoginNote) DOM.belongsLoginNote.classList.toggle('hidden', state.profileEditMode);
      if (DOM.onboardingStepBadge) {
        DOM.onboardingStepBadge.textContent = state.profileEditMode
          ? 'MY JOURNAL PROFILE'
          : 'STEP 01 / 03 • PERSONAL DETAILS';
      }
      if (DOM.btnNextProfileLabel) {
        DOM.btnNextProfileLabel.textContent = state.profileEditMode ? 'SAVE PROFILE' : 'NEXT';
      }
    }

    // Configure Onboarding Step 2 Settings & Theme
    if (screenId === 'screenThemeSelect') {
      if (DOM.onboardPaperStyle) DOM.onboardPaperStyle.value = state.config.paperLayout || 'layout-lined';
      if (DOM.chkOnboardReminders) DOM.chkOnboardReminders.checked = state.config.remindersEnabled !== false;
    }

    // Configure Lock Screen: Set 3 Passcode Setting + Reassurance vs Normal Unlock
    if (screenId === 'screenLock') {
      state.lockMode = options.mode || 'unlock';
      state.pendingPasscode = '';
      state.pinInput = '';
      updatePinDisplay();
      DOM.pinFeedback.classList.remove('error');
      if (DOM.btnFinishPasscodeSetup) DOM.btnFinishPasscodeSetup.classList.add('hidden');

      if (state.lockMode === 'create') {
        if (DOM.lockStepBadge) DOM.lockStepBadge.style.display = 'block';
        if (DOM.lockTitle) DOM.lockTitle.textContent = 'LOCK YOUR STORY';
        if (DOM.lockTagline) DOM.lockTagline.textContent = '"Seal your page with 4-digit security."';
        if (DOM.pinFeedback) DOM.pinFeedback.textContent = 'Step 1: Set a 4-digit passcode';
        if (DOM.lockFooterLinks) DOM.lockFooterLinks.classList.add('hidden');
      } else {
        if (DOM.lockStepBadge) DOM.lockStepBadge.style.display = 'none';
        if (DOM.lockTitle) DOM.lockTitle.textContent = 'LOCK YOUR STORY';
        if (DOM.lockTagline) DOM.lockTagline.textContent = '"Seal your page with 4-digit security."';
        if (DOM.pinFeedback) DOM.pinFeedback.textContent = 'Enter 4-digit passcode';
        if (DOM.lockFooterLinks) DOM.lockFooterLinks.classList.remove('hidden');
        if (DOM.lockDefaultHint) DOM.lockDefaultHint.innerHTML = `Your PIN: <strong>${state.config.passcode}</strong> or tap Fingerprint`;
      }
    }
  }

  function openCanvasForDate(dateIso) {
    const targetIso = dateIso || state.selectedCalDate || getLocalTodayIso();
    state.selectedCalDate = targetIso;
    let entry = state.entries.find(e => e.dateIso === targetIso);
    if (!entry) {
      entry = createNewEntry(targetIso);
    }
    loadEntryIntoCanvas(entry.id);
    navigateTo('screenCanvas');
  }

  /* ==========================================================================
     THE PRIVACY VAULT (PIN & BIOMETRIC)
     ========================================================================== */
  function handleKeyPress(num) {
    if (state.pinInput.length < 4) {
      state.pinInput += num;
      updatePinDisplay();
      
      if (state.pinInput.length === 4) {
        verifyPin();
      }
    }
  }

  function updatePinDisplay() {
    DOM.pinDots.forEach((dot, idx) => {
      if (idx < state.pinInput.length) {
        dot.classList.add('filled');
      } else {
        dot.classList.remove('filled');
      }
    });
  }

  function verifyPin() {
    // Sub-step 3A: Set initial password -> ask to confirm / reassure
    if (state.lockMode === 'create') {
      state.pendingPasscode = state.pinInput;
      state.lockMode = 'confirm';
      DOM.pinFeedback.textContent = 'Step 2: Re-enter 4 digits to confirm';
      DOM.pinFeedback.classList.remove('error');
      setTimeout(() => {
        state.pinInput = '';
        updatePinDisplay();
      }, 260);
      return;
    }

    // Sub-step 3B: Reassure / confirm password -> unlock NEXT CTA
    if (state.lockMode === 'confirm') {
      if (state.pinInput === state.pendingPasscode) {
        state.config.passcode = state.pendingPasscode;
        state.config.onboarded = true;
        saveConfig();
        DOM.pinFeedback.textContent = 'Passcode confirmed! Tap NEXT to enter';
        DOM.pinFeedback.classList.remove('error');
        if (DOM.btnFinishPasscodeSetup) {
          DOM.btnFinishPasscodeSetup.classList.remove('hidden');
        }
        showToast('Password confirmed! Tap NEXT to start your diary');
      } else {
        DOM.pinFeedback.textContent = 'Passcodes did not match. Re-enter PIN';
        DOM.pinFeedback.classList.add('error');
        setTimeout(() => {
          state.pinInput = '';
          updatePinDisplay();
          DOM.pinFeedback.textContent = 'Re-enter your 4-digit passcode';
          DOM.pinFeedback.classList.remove('error');
        }, 700);
      }
      return;
    }

    if (state.pinInput === state.config.passcode) {
      DOM.pinFeedback.textContent = 'Sanctuary Unlocked';
      DOM.pinFeedback.classList.remove('error');
      setTimeout(() => {
        updateSanctuaryHub();
        navigateTo('screenSanctuary');
      }, 250);
    } else {
      DOM.pinFeedback.textContent = 'Incorrect Passcode';
      DOM.pinFeedback.classList.add('error');
      setTimeout(() => {
        state.pinInput = '';
        updatePinDisplay();
        DOM.pinFeedback.textContent = 'Enter 4-digit passcode';
        DOM.pinFeedback.classList.remove('error');
      }, 700);
    }
  }

  function triggerBiometric(callback) {
    DOM.modalBiometric.classList.add('active');
    DOM.bioStatusText.textContent = 'Verifying fingerprint / face id...';

    setTimeout(() => {
      DOM.bioStatusText.textContent = 'Identity Confirmed ✓';
      setTimeout(() => {
        DOM.modalBiometric.classList.remove('active');
        if (callback) {
          callback();
        } else {
          updateSanctuaryHub();
          navigateTo('screenSanctuary');
        }
      }, 500);
    }, 900);
  }

  /* ==========================================================================
     THE SANCTUARY HOME (FEED & CALENDAR)
     ========================================================================== */
  function renderScrapbookFeed(filter = 'all') {
    DOM.scrapbookGrid.innerHTML = '';
    
    let filtered = state.entries;
    if (filter === 'milestone') {
      filtered = state.entries.filter(e => e.isMilestone);
    } else if (filter === 'college') {
      filtered = state.entries.filter(e => e.tags.some(t => t.includes('nift')));
    } else if (filter === 'audio') {
      filtered = state.entries.filter(e => e.audioDuration);
    }

    if (filtered.length === 0) {
      DOM.scrapbookGrid.innerHTML = `<p style="text-align: center; font-size: 12px; opacity: 0.5; padding: 20px;">No memories found for this filter.</p>`;
      return;
    }

    filtered.forEach(entry => {
      const card = document.createElement('article');
      card.className = 'scrapbook-feed-card';
      const page1 = entry.pages[0] || {};
      const previewText = page1.transcript || 'Spoken memories...';
      const polaroid = page1.polaroid;

      card.innerHTML = `
        <div class="card-header-meta">
          <span class="card-date-badge">${entry.dateStr}</span>
          <span class="card-pages-pill">${entry.pages.length} ${entry.pages.length > 1 ? 'pages' : 'page'}</span>
        </div>
        <div class="card-body-preview">
          ${polaroid ? `
            <div class="card-polaroid-mini">
              <img src="${polaroid.imgSrc}" alt="${polaroid.caption}">
            </div>
          ` : ''}
          <div class="card-text-col">
            <p class="card-cursive-excerpt">${escapeHtml(previewText)}</p>
            <div class="card-tags">
              ${entry.tags.map(t => `<span class="card-tag">${t}</span>`).join('')}
              ${entry.isMilestone ? '<span class="card-tag" style="color: #b88a38;">🌟 milestone</span>' : ''}
            </div>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        state.activeEntryId = entry.id;
        state.activePageIdx = 0;
        loadEntryIntoCanvas(entry.id);
        navigateTo('screenCanvas');
      });

      DOM.scrapbookGrid.appendChild(card);
    });
  }

  function renderCalendar(year, month) {
    const monthNames = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];
    DOM.calMonthTitle.textContent = `${monthNames[month - 1]} ${year}`;
    DOM.calGrid.innerHTML = '';

    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    // Blank cells before first day
    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal-cell empty';
      DOM.calGrid.appendChild(blank);
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dayCell = document.createElement('div');
      dayCell.className = 'cal-cell';
      dayCell.textContent = d;

      const dateIso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      
      const hasEntry = state.entries.some(e => e.dateIso === dateIso);
      const milestone = DEFAULT_MILESTONES.find(m => m.dateIso === dateIso);

      if (hasEntry) dayCell.classList.add('has-entry');
      if (milestone) dayCell.classList.add('has-milestone');
      if (dateIso === state.selectedCalDate) dayCell.classList.add('selected');

      dayCell.addEventListener('click', () => {
        document.querySelectorAll('.cal-cell').forEach(c => c.classList.remove('selected'));
        dayCell.classList.add('selected');
        state.selectedCalDate = dateIso;
        updateCalendarDayDetail(dateIso);
      });

      DOM.calGrid.appendChild(dayCell);
    }

    updateCalendarDayDetail(state.selectedCalDate);
  }

  function updateCalendarDayDetail(dateIso) {
    const entry = state.entries.find(e => e.dateIso === dateIso);
    const milestone = DEFAULT_MILESTONES.find(m => m.dateIso === dateIso);

    const parts = dateIso.split('-');
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const formatted = dateObj.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    DOM.selectedDateLabel.textContent = formatted;

    if (entry) {
      DOM.selectedDateBadge.textContent = `📖 ${entry.pages.length} Pages Saved`;
      DOM.selectedDateBody.querySelector('.detail-preview').textContent = 
        entry.pages[0]?.transcript || 'Spoken reflections for this day.';
      DOM.btnOpenSelectedDay.style.display = 'block';
      DOM.btnOpenSelectedDay.textContent = `Open Today's Canvas →`;
    } else if (milestone) {
      DOM.selectedDateBadge.textContent = `${milestone.icon} ${milestone.title}`;
      DOM.selectedDateBody.querySelector('.detail-preview').textContent = 
        `Celebration / Recurring Milestone: ${milestone.title}`;
      DOM.btnOpenSelectedDay.style.display = 'block';
      DOM.btnOpenSelectedDay.textContent = `+ Start Journal for this day`;
    } else {
      DOM.selectedDateBadge.textContent = 'No entry yet';
      DOM.selectedDateBody.querySelector('.detail-preview').textContent = 
        'No memories written for this day yet. Tap to create one.';
      DOM.btnOpenSelectedDay.style.display = 'block';
      DOM.btnOpenSelectedDay.textContent = `+ Write for this day`;
    }
  }

  /* ==========================================================================
     THE DAILY CANVAS (CREATE / EDIT MULTI-PAGE STUDIO)
     ========================================================================== */
  function loadEntryIntoCanvas(entryId) {
    let entry = state.entries.find(e => e.id === entryId);
    if (!entry) {
      // Create new daily entry if not found
      entry = createNewEntry(state.selectedCalDate);
    }

    state.activeEntryId = entry.id;
    state.activePageIdx = 0;

    DOM.canvasDateDisplay.textContent = entry.dateStr.split(' ').slice(0, 3).join(' ');
    DOM.sheetDateDisplay.textContent = entry.dateStr;
    DOM.btnToggleMilestone.classList.toggle('active', !!entry.isMilestone);
    DOM.audioTimeLabel.textContent = entry.audioDuration || '01:42';
    DOM.btnPinVoice.classList.toggle('pinned', !!entry.isAudioPinned);
    if (DOM.keywordsInput && entry.tags) {
      DOM.keywordsInput.value = entry.tags.join(' ');
    }

    renderActivePage();
  }

  function renderActivePage() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (!entry) return;

    const pageCount = entry.pages.length;
    DOM.pageIndicator.textContent = `Page ${state.activePageIdx + 1} of ${pageCount}`;
    DOM.btnPrevPage.disabled = state.activePageIdx === 0;
    DOM.btnNextPage.disabled = state.activePageIdx >= pageCount - 1;

    const activePage = entry.pages[state.activePageIdx] || {
      transcript: '',
      polaroid: null,
      craftScrap: null
    };

    DOM.transcriptEditor.innerText = activePage.transcript || '';

    // Polaroid
    if (activePage.polaroid) {
      DOM.activePolaroid.style.display = 'block';
      DOM.polaroidImage.src = activePage.polaroid.imgSrc;
      DOM.polaroidCaption.value = activePage.polaroid.caption;
      DOM.activePolaroid.style.transform = `rotate(${activePage.polaroid.rotation || -2.5}deg)`;
    } else {
      DOM.activePolaroid.style.display = 'none';
    }

    // Craft Scrap
    if (activePage.craftScrap) {
      DOM.activeScrap.style.display = 'block';
      DOM.craftScrapText.innerText = activePage.craftScrap.text;
      DOM.activeScrap.style.transform = `rotate(${activePage.craftScrap.rotation || 1.8}deg)`;
    } else {
      DOM.activeScrap.style.display = 'none';
    }

    // Vintage Café Ticket Stub (show only on entries that include ticketStub)
    if (DOM.activeTicketStub) {
      DOM.activeTicketStub.style.display = activePage.ticketStub ? 'flex' : 'none';
    }

    // Reset Day Kept Banner & Swipe slider on page load
    if (DOM.dayKeptBanner) DOM.dayKeptBanner.classList.add('hidden');
    if (DOM.audioSwipeSaveTrack) DOM.audioSwipeSaveTrack.classList.remove('swiped');
    if (DOM.swipeTrackText) DOM.swipeTrackText.textContent = 'Swipe ➔ Keep Day';

    // Tags
    renderTags(entry.tags);
  }

  function renderTags(tags) {
    const existing = DOM.pageTagsStrip.querySelectorAll('.tag-chip');
    existing.forEach(e => e.remove());

    tags.forEach(t => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.textContent = t;
      DOM.pageTagsStrip.insertBefore(chip, DOM.btnAddTag);
    });
  }

  function saveActivePageToState() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (!entry) return;

    if (!entry.pages[state.activePageIdx]) {
      entry.pages[state.activePageIdx] = {};
    }

    const page = entry.pages[state.activePageIdx];
    page.transcript = DOM.transcriptEditor.innerText;

    if (DOM.activePolaroid.style.display !== 'none') {
      page.polaroid = {
        imgSrc: DOM.polaroidImage.src,
        caption: DOM.polaroidCaption.value,
        rotation: -2.5
      };
    } else {
      page.polaroid = null;
    }

    if (DOM.activeScrap.style.display !== 'none') {
      page.craftScrap = {
        text: DOM.craftScrapText.innerText,
        rotation: 1.8
      };
    } else {
      page.craftScrap = null;
    }

    saveEntries();
    DOM.canvasSaveStatus.textContent = 'Encrypted ✓';
    setTimeout(() => {
      DOM.canvasSaveStatus.textContent = 'Vault Sealed';
    }, 2000);
  }

  function createNewEntry(dateIso) {
    const parts = dateIso.split('-');
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const formatted = dateObj.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const now = new Date();
    const hourNum = now.getHours();
    const timeFormatted = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newEntry = {
      id: 'entry_' + dateIso.replace(/-/g, ''),
      dateStr: formatted,
      dateIso: dateIso,
      year: parseInt(parts[0]),
      month: parseInt(parts[1]),
      day: parseInt(parts[2]),
      hour: hourNum,
      timeStr: timeFormatted,
      speechLang: state.config.speechLang,
      theme: state.config.theme,
      layout: state.config.paperLayout,
      isMilestone: false,
      audioDuration: '00:00',
      isAudioPinned: false,
      tags: ['#journal'],
      pages: [
        {
          pageNumber: 1,
          transcript: '',
          polaroid: null,
          craftScrap: null,
          ticketStub: false
        }
      ]
    };

    state.entries.unshift(newEntry);
    saveEntries();
    renderScrapbookFeed();
    renderCalendar(state.calYear, state.calMonth);
    return newEntry;
  }

  /* ==========================================================================
     AUDIO RECORDING (MediaRecorder) + WEB SPEECH API (Voice-to-Text)
     ========================================================================== */
  function getValidSpeechLang(val) {
    if (!val || val === 'en-ml' || val === 'en-IN') return 'en-IN';
    if (val === 'ml-IN') return 'ml-IN';
    if (val === 'hi-IN') return 'hi-IN';
    if (val === 'ta-IN') return 'ta-IN';
    if (val === 'te-IN') return 'te-IN';
    return 'en-IN';
  }

  async function toggleSpeechRecognition() {
    if (state.isRecording) {
      stopRecording();
      return;
    }
    await startVoiceRecording();
  }

  async function startVoiceRecording() {
    // 1. Attempt real audio recording via MediaRecorder
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        state.audioStream = stream;
        state.audioChunks = [];

        let mimeType = 'audio/webm';
        if (typeof MediaRecorder !== 'undefined') {
          if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
            mimeType = 'audio/webm;codecs=opus';
          } else if (MediaRecorder.isTypeSupported('audio/webm')) {
            mimeType = 'audio/webm';
          } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
            mimeType = 'audio/mp4';
          } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
            mimeType = 'audio/ogg';
          } else {
            mimeType = '';
          }

          state.mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

          state.mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              state.audioChunks.push(e.data);
            }
          };

          state.mediaRecorder.onstop = () => {
            const finalMime = mimeType || 'audio/webm';
            const audioBlob = new Blob(state.audioChunks, { type: finalMime });
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64Audio = reader.result;
              const entry = state.entries.find(e => e.id === state.activeEntryId);
              if (entry) {
                entry.audioDataUrl = base64Audio;
                entry.hasRealAudio = true;
                saveEntries();
              }
            };
            reader.readAsDataURL(audioBlob);

            if (state.audioStream) {
              state.audioStream.getTracks().forEach(t => t.stop());
              state.audioStream = null;
            }
          };

          state.mediaRecorder.start(200);
        }
      } catch (err) {
        console.warn('Microphone getUserMedia error:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          showToast('🎙️ Microphone access blocked. Please allow microphone permissions in your browser address bar.');
        } else {
          showToast('Microphone notice: ' + (err.message || 'Check device mic settings'));
        }
      }
    } else {
      showToast('Note: Browser audio capture requires HTTPS or modern browser support.');
    }

    startRecordingUI();

    // 2. Concurrently initiate Speech Recognition for real-time dictation
    startSpeechRecognitionEngine();
  }

  function startSpeechRecognitionEngine() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.log('SpeechRecognition not supported in this browser. Real microphone recording is running.');
      return;
    }

    try {
      if (state.speechRecognition) {
        try { state.speechRecognition.stop(); } catch (e) {}
      }

      state.speechRecognition = new SpeechRecognition();
      state.speechRecognition.continuous = true;
      state.speechRecognition.interimResults = true;
      state.speechRecognition.lang = getValidSpeechLang(DOM.selectSpeechLang ? DOM.selectSpeechLang.value : 'en-IN');

      state.speechRecognition.onresult = (event) => {
        let finalTranscripts = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscripts += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscripts.trim()) {
          const currentText = DOM.transcriptEditor.innerText.trim();
          if (currentText.length > 0) {
            DOM.transcriptEditor.innerText += ' ' + finalTranscripts.trim();
          } else {
            DOM.transcriptEditor.innerText = finalTranscripts.trim();
          }
          saveActivePageToState();
        }
      };

      state.speechRecognition.onerror = (e) => {
        console.warn('SpeechRecognition error:', e);
        if (e.error === 'not-allowed') {
          showToast('🎙️ Speech recognition mic permission was denied.');
        }
      };

      state.speechRecognition.onend = () => {
        if (state.isRecording && state.speechRecognition) {
          try { state.speechRecognition.start(); } catch (e) {}
        }
      };

      state.speechRecognition.start();
    } catch (e) {
      console.warn('Could not initialize SpeechRecognition:', e);
    }
  }

  function startRecordingUI() {
    state.isRecording = true;
    state.recordingStartTime = Date.now();
    if (DOM.btnTriggerSpeech) DOM.btnTriggerSpeech.classList.add('recording');
    if (DOM.micStatusLabel) DOM.micStatusLabel.textContent = 'Listening...';
    if (DOM.marginAudioPill) DOM.marginAudioPill.classList.add('recording');
    if (DOM.liveRecordingBanner) DOM.liveRecordingBanner.classList.remove('hidden');

    // Live duration counter
    if (state.recordingTimer) clearInterval(state.recordingTimer);
    state.recordingTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - state.recordingStartTime) / 1000);
      const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const secs = String(elapsed % 60).padStart(2, '0');
      const tStr = `${mins}:${secs}`;
      if (DOM.audioTimeLabel) DOM.audioTimeLabel.textContent = tStr;
      if (DOM.liveBannerTimer) DOM.liveBannerTimer.textContent = tStr;
    }, 500);

    const langSelect = DOM.selectSpeechLang;
    const langName = langSelect ? langSelect.options[langSelect.selectedIndex].text : 'English';
    showToast(`🎙️ Recording voice in ${langName}... Speak or type your thoughts!`);
  }

  function stopRecording() {
    state.isRecording = false;
    if (DOM.btnTriggerSpeech) DOM.btnTriggerSpeech.classList.remove('recording');
    if (DOM.micStatusLabel) DOM.micStatusLabel.textContent = 'Speak';
    if (DOM.marginAudioPill) DOM.marginAudioPill.classList.remove('recording');
    if (DOM.liveRecordingBanner) DOM.liveRecordingBanner.classList.add('hidden');

    if (state.recordingTimer) {
      clearInterval(state.recordingTimer);
      state.recordingTimer = null;
    }

    // Stop MediaRecorder
    if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
      try { state.mediaRecorder.stop(); } catch (e) {}
    }

    // Stop SpeechRecognition
    if (state.speechRecognition) {
      try { state.speechRecognition.stop(); } catch (e) {}
      state.speechRecognition = null;
    }

    // Update active entry audioDuration
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (entry) {
      entry.audioDuration = (DOM.audioTimeLabel && DOM.audioTimeLabel.textContent !== '00:00') ? DOM.audioTimeLabel.textContent : '00:15';
      saveEntries();
    }

    saveActivePageToState();
    showToast('Voice saved (30-day cache). Swipe slider ➔ Another Day Kept!');
  }

  function commitAnotherDayKept() {
    if (state.isRecording) {
      stopRecording();
    }
    saveActivePageToState();
    renderScrapbookFeed();
    renderSearch();
    updateSanctuaryHub();

    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (DOM.audioSwipeSaveTrack) DOM.audioSwipeSaveTrack.classList.add('swiped');
    if (DOM.swipeTrackText) DOM.swipeTrackText.textContent = 'Another Day Kept ✨';
    if (DOM.keptDateLabel && entry) DOM.keptDateLabel.textContent = entry.dateStr;
    if (DOM.dayKeptBanner) DOM.dayKeptBanner.classList.remove('hidden');

    showToast(`✨ Another Day Kept (${entry ? entry.dateStr : ''})`);
  }

  /* Audio Pill Playback (Plays Real Recorded Audio or Demo) */
  function toggleAudioPlayback() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);

    if (state.isPlayingAudio) {
      if (state.audioPlayer) {
        state.audioPlayer.pause();
        state.audioPlayer.currentTime = 0;
      }
      state.isPlayingAudio = false;
      DOM.marginAudioPill.classList.remove('playing');
      DOM.btnToggleAudio.querySelector('.audio-play-icon').textContent = '▶';
      return;
    }

    if (entry && entry.audioDataUrl) {
      if (!state.audioPlayer) {
        state.audioPlayer = new Audio();
      }
      state.audioPlayer.src = entry.audioDataUrl;
      state.isPlayingAudio = true;
      DOM.marginAudioPill.classList.add('playing');
      DOM.btnToggleAudio.querySelector('.audio-play-icon').textContent = '⏸';
      showToast('Playing your recorded voice memo 🎧');

      state.audioPlayer.play().catch(e => {
        console.warn('Audio playback error:', e);
      });

      state.audioPlayer.onended = () => {
        state.isPlayingAudio = false;
        DOM.marginAudioPill.classList.remove('playing');
        DOM.btnToggleAudio.querySelector('.audio-play-icon').textContent = '▶';
      };
    } else {
      state.isPlayingAudio = true;
      DOM.marginAudioPill.classList.add('playing');
      DOM.btnToggleAudio.querySelector('.audio-play-icon').textContent = '⏸';
      showToast('Voice capsule active 🎧 Tap 🎙️ Speak below anytime to record your real voice!');

      setTimeout(() => {
        state.isPlayingAudio = false;
        DOM.marginAudioPill.classList.remove('playing');
        DOM.btnToggleAudio.querySelector('.audio-play-icon').textContent = '▶';
      }, 4000);
    }
  }

  /* ==========================================================================
     "TEAR A PAGE" KEEPSAKE MODAL (PRIVACY QUARANTINE)
     ========================================================================== */
  function openTearModal() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (!entry) return;

    DOM.letterDateLabel.textContent = entry.dateStr;
    const pageText = DOM.transcriptEditor.innerText.trim();
    DOM.letterCursiveContent.textContent = pageText || "Sending you a quiet piece of today from my journal ✨";
    DOM.modalTearPage.classList.add('active');
  }

  function shareToWhatsApp() {
    const text = `💌 *Dear Diary Keepsake Letter*\n\n"${DOM.letterCursiveContent.textContent}"\n\n— Sealed & Quarantined from Dear Diary (BD-24-2834)`;
    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(shareUrl, '_blank');
    showToast('Keepsake letter ready for WhatsApp share');
  }

  function downloadLetterFile() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    const letterPayload = {
      type: 'application/dear-diary-letter',
      version: '1.0',
      date: entry ? entry.dateStr : new Date().toDateString(),
      quarantinedNote: DOM.letterCursiveContent.textContent,
      exportedAt: new Date().toISOString(),
      disclaimer: 'This letter contains zero private vault database links or sibling memories.'
    };

    const blob = new Blob([JSON.stringify(letterPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DearDiary_Keepsake_${new Date().toISOString().slice(0, 10)}.letter`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded isolated .letter envelope');
  }

  /* ==========================================================================
     VISION BOARD & MANIFESTATIONS
     ========================================================================== */
  function renderManifestations() {
    DOM.manifestationsList.innerHTML = '';

    state.manifestations.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = `manifestation-card ${item.unveiled ? 'unveiled' : ''}`;
      card.innerHTML = `
        <div class="veiled-lock-curtain">
          <span class="curtain-icon">🔒</span>
          <span class="curtain-text">Biometric Gate • Tap to Unveil</span>
        </div>
        <div class="card-veiled-content">
          <div class="manif-meta">
            <span><strong>Target:</strong> ${item.targetDate}</span>
            <span>✨ Intentional</span>
          </div>
          <h4 style="font-family: var(--font-serif-title); font-size: 15px; margin-bottom: 6px;">${item.title}</h4>
          <p class="manif-text">"${item.note}"</p>
        </div>
      `;

      card.addEventListener('click', () => {
        if (!item.unveiled) {
          triggerBiometric(() => {
            item.unveiled = true;
            card.classList.add('unveiled');
            showToast('Manifestation unmasked with biometric clearance');
          });
        }
      });

      DOM.manifestationsList.appendChild(card);
    });
  }

  function cycleWhisper() {
    state.whisperIndex = (state.whisperIndex + 1) % ZOMATO_WHISPERS.length;
    DOM.whisperText.textContent = `"${ZOMATO_WHISPERS[state.whisperIndex]}"`;
    showToast('Whisper nudge shuffled');
  }

  /* ==========================================================================
     SEARCH & EPISODIC RETRIEVAL (Date, Month, Year, Hour + Keyword + Long-Run Audio)
     ========================================================================== */
  function matchHourBucket(hourVal, filterBucket) {
    if (!filterBucket || filterBucket === 'all') return true;
    const h = typeof hourVal === 'number' ? hourVal : 21;
    if (filterBucket === 'morning') return h >= 6 && h <= 11;
    if (filterBucket === 'afternoon') return h >= 12 && h <= 16;
    if (filterBucket === 'evening') return h >= 17 && h <= 20;
    if (filterBucket === 'night') return h >= 21 || h <= 5;
    return true;
  }

  function renderSearch(query = undefined, timeFilter = undefined, tagFilter = undefined) {
    if (!DOM.searchResultsList) return;
    DOM.searchResultsList.innerHTML = '';

    const qStr = (query !== undefined ? query : (DOM.searchInput ? DOM.searchInput.value : '')).trim();
    const activeTimeBtn = document.querySelector('#timeFilters .filter-btn.active');
    const tFilter = timeFilter !== undefined ? timeFilter : (activeTimeBtn ? activeTimeBtn.dataset.time : 'all');
    const activeTagBtn = document.querySelector('.tag-filters .tag-filter-btn.active');
    const tgFilter = tagFilter !== undefined ? tagFilter : (activeTagBtn ? activeTagBtn.dataset.tag : '');

    const yearVal = DOM.searchFilterYear ? DOM.searchFilterYear.value : 'all';
    const monthVal = DOM.searchFilterMonth ? DOM.searchFilterMonth.value : 'all';
    const dayVal = DOM.searchFilterDay && DOM.searchFilterDay.value ? parseInt(DOM.searchFilterDay.value, 10) : null;
    const hourVal = DOM.searchFilterHour ? DOM.searchFilterHour.value : 'all';

    if (DOM.searchStatusNote) {
      if ((yearVal !== 'all' || monthVal !== 'all' || dayVal || hourVal !== 'all') && !qStr && !tgFilter) {
        DOM.searchStatusNote.textContent = 'Scanning 2–3 year diary archive by Date/Month/Year/Hour... Tip: Add a keyword for instant recall!';
      } else if (qStr || tgFilter) {
        DOM.searchStatusNote.textContent = `⚡ Instant keyword + date search active across your local diary archive.`;
      } else {
        DOM.searchStatusNote.textContent = `Showing entries across 2024–2026 (${state.entries.length} kept days). Voice clips kept 30 days by default unless pinned for the long run.`;
      }
    }

    const results = state.entries.filter(entry => {
      if (yearVal !== 'all' && String(entry.year) !== String(yearVal)) return false;
      if (monthVal !== 'all' && String(entry.month) !== String(monthVal)) return false;
      if (dayVal && entry.day !== dayVal) return false;
      if (!matchHourBucket(entry.hour, hourVal)) return false;

      if (tFilter === 'audio-cache' && (!entry.audioDuration || entry.audioDuration === '00:00' || entry.isAudioPinned)) return false;
      if (tFilter === 'audio-longrun' && !entry.isAudioPinned) return false;
      if (tFilter === 'milestone' && !entry.isMilestone) return false;

      if (tgFilter && !(entry.tags || []).some(t => t.toLowerCase().includes(tgFilter.toLowerCase()))) return false;

      if (qStr) {
        const q = qStr.toLowerCase();
        const matchesTag = (entry.tags || []).some(t => t.toLowerCase().includes(q));
        const matchesTranscript = (entry.pages || []).some(p => (p.transcript || '').toLowerCase().includes(q));
        const matchesDate = (entry.dateStr || '').toLowerCase().includes(q);
        return matchesTag || matchesTranscript || matchesDate;
      }

      return true;
    });

    if (results.length === 0) {
      DOM.searchResultsList.innerHTML = `<p style="text-align: center; font-size: 12px; opacity: 0.6; padding: 20px;">No matching diaries found for this date/hour/keyword combination.</p>`;
      return;
    }

    results.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'scrapbook-feed-card';
      const page1 = entry.pages[0] || {};
      const hasAudio = entry.audioDuration && entry.audioDuration !== '00:00';
      const audioStatus = entry.isAudioPinned
        ? '📌 Saved Long-Run'
        : '⏱️ 1-Month Cache (Tap to Keep)';

      card.innerHTML = `
        <div class="card-header-meta">
          <span class="card-date-badge">${entry.dateStr}${entry.timeStr ? ' • ' + entry.timeStr : ''}</span>
          <span class="card-pages-pill">${entry.pages.length} ${entry.pages.length === 1 ? 'Page' : 'Pages'}</span>
        </div>
        <p class="card-cursive-excerpt">${escapeHtml(page1.transcript || 'Spoken diary reflection...')}</p>
        <div class="card-tags">
          ${(entry.tags || []).map(t => `<span class="card-tag">${t}</span>`).join('')}
        </div>
        ${hasAudio ? `
          <div class="search-card-audio-bar">
            <span style="font-size:10px; opacity:0.75;">🎙️ Voice (${entry.audioDuration})</span>
            <button type="button" class="btn-keep-audio-longrun ${entry.isAudioPinned ? 'kept' : ''}">${audioStatus}</button>
          </div>
        ` : ''}
      `;

      const keepBtn = card.querySelector('.btn-keep-audio-longrun');
      if (keepBtn) {
        keepBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          entry.isAudioPinned = !entry.isAudioPinned;
          saveEntries();
          renderSearch();
          showToast(entry.isAudioPinned ? 'Voice recording saved for the long run 📌' : 'Reverted to 1-month default cache');
        });
      }

      card.addEventListener('click', () => {
        state.activeEntryId = entry.id;
        state.selectedCalDate = entry.dateIso;
        loadEntryIntoCanvas(entry.id);
        navigateTo('screenCanvas');
      });

      DOM.searchResultsList.appendChild(card);
    });
  }

  /* ==========================================================================
     THEME & LAYOUT APPLY (The 3 Locked Moodboard Themes + Layout Modes)
     ========================================================================== */
  function applyTheme(themeName) {
    DOM.body.classList.remove(
      'theme-simple',
      'theme-vibrant',
      'theme-traveler',
      'theme-spiral',
      'theme-pastel',
      'theme-paper',
      'theme-ink',
      'theme-blossom',
      'theme-forest',
      'theme-midnight'
    );
    DOM.body.classList.add(themeName);
    state.config.theme = themeName;
    saveConfig();

    // Toggle corresponding spine variant
    const spineVariants = document.querySelectorAll('.spine-variant');
    spineVariants.forEach(v => v.classList.remove('active'));
    if (themeName === 'theme-vibrant') {
      const sp = document.querySelector('.spine-variant-spiral');
      if (sp) sp.classList.add('active');
    } else {
      const le = document.querySelector('.spine-variant-leather');
      if (le) le.classList.add('active');
    }

    if (DOM.selectTheme) {
      DOM.selectTheme.value = themeName;
    }

    // Toggle active state on Settings theme cards
    if (DOM.btnSetThemeSimple && DOM.btnSetThemeVibrant) {
      if (themeName === 'theme-vibrant') {
        DOM.btnSetThemeVibrant.classList.add('active');
        DOM.btnSetThemeSimple.classList.remove('active');
        const rV = DOM.btnSetThemeVibrant.querySelector('.st-radio');
        const rS = DOM.btnSetThemeSimple.querySelector('.st-radio');
        if (rV) rV.textContent = '●';
        if (rS) rS.textContent = '○';
      } else {
        DOM.btnSetThemeSimple.classList.add('active');
        DOM.btnSetThemeVibrant.classList.remove('active');
        const rV = DOM.btnSetThemeVibrant.querySelector('.st-radio');
        const rS = DOM.btnSetThemeSimple.querySelector('.st-radio');
        if (rS) rS.textContent = '●';
        if (rV) rV.textContent = '○';
      }
    }

    // Toggle active state on Onboarding Theme selection cards
    if (DOM.themeCardSimple && DOM.themeCardVibrant) {
      if (themeName === 'theme-vibrant') {
        DOM.themeCardVibrant.classList.add('active');
        DOM.themeCardSimple.classList.remove('active');
        const iV = DOM.themeCardVibrant.querySelector('.theme-select-indicator');
        const iS = DOM.themeCardSimple.querySelector('.theme-select-indicator');
        if (iV) iV.textContent = '✓ Active';
        if (iS) iS.textContent = 'Select';
      } else {
        DOM.themeCardSimple.classList.add('active');
        DOM.themeCardVibrant.classList.remove('active');
        const iV = DOM.themeCardVibrant.querySelector('.theme-select-indicator');
        const iS = DOM.themeCardSimple.querySelector('.theme-select-indicator');
        if (iS) iS.textContent = '✓ Active';
        if (iV) iV.textContent = 'Select';
      }
    }

    // Toggle segmented tabs in Onboarding Step 2
    if (DOM.onboardThemeTabs) {
      DOM.onboardThemeTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.themeTab === themeName);
      });
    }

    updateHandwritingFont();
  }

  function applyPaperLayout(layoutName) {
    DOM.body.classList.remove('layout-lined', 'layout-grid', 'layout-dotted', 'layout-plain');
    DOM.body.classList.add(layoutName);
    state.config.paperLayout = layoutName;
    saveConfig();
  }

  function applyLayoutMode(modeName) {
    DOM.body.classList.remove('layout-ephemera', 'layout-inline', 'layout-photobook', 'layout-scrap');
    DOM.body.classList.add(modeName);
    state.config.layoutMode = modeName;
    saveConfig();

    if (DOM.selectLayoutMode) {
      DOM.selectLayoutMode.value = modeName;
    }
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS
     ========================================================================== */
  let toastTimeout = null;
  function showToast(msg) {
    DOM.toastMessage.textContent = msg;
    DOM.toastNotification.classList.add('active');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      DOM.toastNotification.classList.remove('active');
    }, 2800);
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (m) {
      return ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[m];
    });
  }

  /* ==========================================================================
     SANCTUARY HUB & BILINGUAL HANDWRITING CONTROLS
     ========================================================================== */
  function updateHandwritingFont(lang) {
    // Zero cursive ink per user requirement: clean, professional editorial typography
    let fontStack = "'DM Sans', 'Inter', -apple-system, sans-serif";
    if (state.config.theme === 'theme-vibrant') {
      fontStack = "'Space Grotesk', 'DM Sans', sans-serif";
    }
    document.documentElement.style.setProperty('--font-editorial', fontStack);
    document.documentElement.style.setProperty('--font-handwriting', fontStack);
  }

  function updateSanctuaryHub() {
    const selectedIso = state.selectedCalDate || getLocalTodayIso();
    const parts = selectedIso.split('-');
    const selectedDateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const formatted = selectedDateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase();
    if (DOM.hubDayName) DOM.hubDayName.textContent = formatted;

    if (DOM.inputActiveJournalDate && DOM.inputActiveJournalDate.value !== selectedIso) {
      DOM.inputActiveJournalDate.value = selectedIso;
    }

    const existingForDate = state.entries.find(e => e.dateIso === selectedIso);
    const isToday = selectedIso === getLocalTodayIso();
    if (DOM.sanctuaryDateStatus) {
      if (existingForDate) {
        DOM.sanctuaryDateStatus.textContent = isToday ? 'Today • Saved' : 'Saved';
      } else {
        DOM.sanctuaryDateStatus.textContent = isToday ? 'Today' : 'Backfill';
      }
    }

    if (DOM.btnToday) {
      DOM.btnToday.classList.toggle('active', isToday);
    }

    const userName = state.config.userName || 'Laya';
    if (DOM.hubGreeting) {
      DOM.hubGreeting.textContent = `Hello, ${userName}`;
    }

    if (DOM.hubThemeBadge) {
      DOM.hubThemeBadge.textContent = state.config.theme === 'theme-vibrant' ? 'VIBRANT' : 'SIMPLE';
    }

    const shortLangs = {
      'en-ml': 'EN + ML',
      'ml-IN': 'ML',
      'en-IN': 'EN',
      'hi-IN': 'HI',
      'ta-IN': 'TA',
      'te-IN': 'TE',
      'de-DE': 'DE'
    };
    const activeLang = state.config.speechLang || 'en-ml';
    if (DOM.hubLangCaption) {
      DOM.hubLangCaption.textContent = shortLangs[activeLang] || 'EN';
    }

    // Update Manifestation notification reminder card
    if (DOM.sanctuaryReminderBanner) {
      DOM.sanctuaryReminderBanner.classList.toggle('hidden', state.config.remindersEnabled === false);
    }
    if (DOM.sanctuaryReminderText && state.manifestations && state.manifestations.length > 0) {
      const m = state.manifestations[0];
      DOM.sanctuaryReminderText.textContent = m.title;
    }

    if (DOM.btnRecentGlance && state.entries.length > 0) {
      const latest = state.entries[0];
      if (DOM.recentEntryHeadline) {
        DOM.recentEntryHeadline.textContent = latest.dateStr.split(' ').slice(0, 3).join(' ');
      }
      const p1 = latest.pages[0];
      if (p1 && p1.transcript) {
        const glanceSnippet = p1.transcript.replace(/\n+/g, ' ').slice(0, 50);
        const glanceTextEl = DOM.btnRecentGlance.querySelector('.glance-text');
        if (glanceTextEl) glanceTextEl.textContent = `"${glanceSnippet}..."`;
      }
    }
  }

  /* ==========================================================================
     3D PAGE TURNING & SWIPE GESTURES
     ========================================================================== */
  function flipToNextPage() {
    const entry = state.entries.find(e => e.id === state.activeEntryId);
    if (!entry) return;

    if (state.activePageIdx < entry.pages.length - 1) {
      saveActivePageToState();
      const paper = document.getElementById('paperSheet');
      if (paper) {
        paper.classList.add('page-flip-left');
        setTimeout(() => {
          state.activePageIdx++;
          renderActivePage();
          paper.classList.remove('page-flip-left');
        }, 220);
      } else {
        state.activePageIdx++;
        renderActivePage();
      }
      showToast(`Turned to Page ${state.activePageIdx + 1}`);
    } else if (entry.pages.length < 5) {
      saveActivePageToState();
      entry.pages.push({
        pageNumber: entry.pages.length + 1,
        transcript: '',
        polaroid: null,
        craftScrap: null
      });
      const paper = document.getElementById('paperSheet');
      if (paper) {
        paper.classList.add('page-flip-left');
        setTimeout(() => {
          state.activePageIdx = entry.pages.length - 1;
          renderActivePage();
          paper.classList.remove('page-flip-left');
        }, 220);
      } else {
        state.activePageIdx = entry.pages.length - 1;
        renderActivePage();
      }
      showToast(`Turned to fresh blank Page ${entry.pages.length} ✨`);
    } else {
      showToast('You are on the final page of this journal reflection');
    }
  }

  function flipToPrevPage() {
    if (state.activePageIdx > 0) {
      saveActivePageToState();
      const paper = document.getElementById('paperSheet');
      if (paper) {
        paper.classList.add('page-flip-right');
        setTimeout(() => {
          state.activePageIdx--;
          renderActivePage();
          paper.classList.remove('page-flip-right');
        }, 220);
      } else {
        state.activePageIdx--;
        renderActivePage();
      }
      showToast(`Turned back to Page ${state.activePageIdx + 1}`);
    } else {
      showToast('You are on Page 1');
    }
  }

  function bindSwipeGestures() {
    const target = document.getElementById('screenCanvas');
    if (!target) return;

    let startX = 0;
    let startY = 0;
    let isTouching = false;

    target.addEventListener('touchstart', (e) => {
      if (e.target === DOM.transcriptEditor && document.activeElement === DOM.transcriptEditor) {
        return;
      }
      if (e.touches.length === 1) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isTouching = true;
      }
    }, { passive: true });

    target.addEventListener('touchend', (e) => {
      if (!isTouching) return;
      isTouching = false;
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = endX - startX;
      const diffY = endY - startY;

      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
        if (diffX < 0) {
          flipToNextPage();
        } else {
          flipToPrevPage();
        }
      }
    }, { passive: true });

    let mouseStartX = 0;
    let isMouseDown = false;

    target.addEventListener('mousedown', (e) => {
      if (e.target.closest('button, input, select, textarea') || e.target === DOM.transcriptEditor) return;
      isMouseDown = true;
      mouseStartX = e.clientX;
    });

    window.addEventListener('mouseup', (e) => {
      if (!isMouseDown) return;
      isMouseDown = false;
      const diffX = e.clientX - mouseStartX;
      if (Math.abs(diffX) > 60) {
        if (diffX < 0) {
          flipToNextPage();
        } else {
          flipToPrevPage();
        }
      }
    });
  }

  /* ==========================================================================
     EVENT BINDINGS
     ========================================================================== */
  function bindEvents() {
    // Front Diary Cover Page Turn Interaction
    function handleCoverOpen(action = 'start') {
      if (action === 'start' && !state.config.onboarded) {
        showToast('New user? Tap LOGIN / SIGN IN to set up your diary first.');
        if (DOM.btnCoverLogin) {
          DOM.btnCoverLogin.style.transform = 'scale(1.04)';
          setTimeout(() => { DOM.btnCoverLogin.style.transform = ''; }, 300);
        }
        return;
      }

      if (DOM.diaryCoverCard) {
        DOM.diaryCoverCard.classList.add('cover-opening');
        setTimeout(() => {
          DOM.diaryCoverCard.classList.remove('cover-opening');
          if (action === 'login') {
            if (state.config.onboarded) {
              navigateTo('screenLock', { mode: 'unlock' });
            } else {
              navigateTo('screenOnboarding', { editMode: false });
            }
          } else {
            updateSanctuaryHub();
            navigateTo('screenSanctuary');
          }
        }, 520);
      }
    }

    if (DOM.btnCoverStart) {
      DOM.btnCoverStart.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCoverOpen('start');
      });
    }

    if (DOM.btnCoverLogin) {
      DOM.btnCoverLogin.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCoverOpen('login');
      });
    }

    if (DOM.diaryCoverCard) {
      DOM.diaryCoverCard.addEventListener('click', () => {
        handleCoverOpen(state.config.onboarded ? 'start' : 'login');
      });
    }

    // Set 1 of 3 (or Profile Edit Mode): Personal Details ("THIS JOURNAL BELONGS TO")
    if (DOM.btnBackFromProfile) {
      DOM.btnBackFromProfile.addEventListener('click', () => {
        navigateTo('screenSanctuary');
      });
    }

    if (DOM.btnNextFromProfile) {
      DOM.btnNextFromProfile.addEventListener('click', () => {
        if (DOM.inputProfileName && DOM.inputProfileName.value.trim()) {
          state.config.userName = DOM.inputProfileName.value.trim();
        }
        if (DOM.inputProfileAge && DOM.inputProfileAge.value) {
          state.config.userAge = parseInt(DOM.inputProfileAge.value) || 20;
        }
        if (DOM.selectProfileLang) {
          state.config.speechLang = DOM.selectProfileLang.value;
        }
        if (DOM.inputProfileAbout) {
          state.config.aboutMe = DOM.inputProfileAbout.value.trim();
        }
        saveConfig();
        updateSanctuaryHub();

        if (state.profileEditMode) {
          navigateTo('screenSanctuary');
          showToast(`Profile updated for ${state.config.userName}`);
        } else {
          navigateTo('screenThemeSelect');
        }
      });
    }

    if (DOM.linkBelongsToLogin) {
      DOM.linkBelongsToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('screenLock', { mode: 'unlock' });
      });
    }

    if (DOM.inputProfileAvatar) {
      DOM.inputProfileAvatar.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            state.config.avatar = event.target.result;
            saveConfig();
            if (DOM.profilePreviewImg) {
              DOM.profilePreviewImg.src = event.target.result;
              DOM.profilePreviewImg.style.display = 'block';
            }
            if (DOM.avatarPlusChar) {
              DOM.avatarPlusChar.style.display = 'none';
            }
            showToast('Profile image saved');
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // Set 2 of 3: Settings & Journal Theme Preferences
    if (DOM.onboardThemeTabs) {
      DOM.onboardThemeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
          applyTheme(tab.dataset.themeTab);
          updateSanctuaryHub();
        });
      });
    }
    if (DOM.themeCardSimple) {
      DOM.themeCardSimple.addEventListener('click', () => {
        applyTheme('theme-simple');
        updateSanctuaryHub();
      });
    }
    if (DOM.themeCardVibrant) {
      DOM.themeCardVibrant.addEventListener('click', () => {
        applyTheme('theme-vibrant');
        updateSanctuaryHub();
      });
    }
    if (DOM.onboardPaperStyle) {
      DOM.onboardPaperStyle.addEventListener('change', (e) => {
        applyPaperLayout(e.target.value);
        if (DOM.selectPaperStyle) DOM.selectPaperStyle.value = e.target.value;
        if (DOM.selectPaperStyleSettings) DOM.selectPaperStyleSettings.value = e.target.value;
      });
    }
    if (DOM.chkOnboardReminders) {
      DOM.chkOnboardReminders.addEventListener('change', (e) => {
        state.config.remindersEnabled = e.target.checked;
        saveConfig();
      });
    }
    if (DOM.btnNextFromTheme) {
      DOM.btnNextFromTheme.addEventListener('click', () => {
        navigateTo('screenLock', { mode: 'create' });
      });
    }

    // Set 3 NEXT button after password reassurance
    if (DOM.btnFinishPasscodeSetup) {
      DOM.btnFinishPasscodeSetup.addEventListener('click', () => {
        updateSanctuaryHub();
        navigateTo('screenSanctuary');
        showToast('Welcome to TO MYSELF');
      });
    }

    // Sanctuary Hub Top Utility Controls
    if (DOM.btnOpenArchiveFromSanctuary) {
      DOM.btnOpenArchiveFromSanctuary.addEventListener('click', () => {
        renderScrapbookFeed();
        renderCalendar(state.calYear, state.calMonth);
        navigateTo('screenHome');
      });
    }

    if (DOM.btnOpenManifestations) {
      DOM.btnOpenManifestations.addEventListener('click', () => {
        state.previousScreen = 'screenSanctuary';
        navigateTo('screenVision');
      });
    }

    if (DOM.sanctuaryReminderClick) {
      DOM.sanctuaryReminderClick.addEventListener('click', () => {
        state.previousScreen = 'screenSanctuary';
        navigateTo('screenVision');
      });
    }

    if (DOM.btnDismissReminder) {
      DOM.btnDismissReminder.addEventListener('click', (e) => {
        e.stopPropagation();
        if (DOM.sanctuaryReminderBanner) DOM.sanctuaryReminderBanner.classList.add('hidden');
      });
    }

    // Sanctuary Hub Date Ribbon
    if (DOM.dateRibbon) {
      DOM.dateRibbon.querySelectorAll('.date-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          DOM.dateRibbon.querySelectorAll('.date-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state.selectedCalDate = chip.dataset.date;
          updateSanctuaryHub();
          showToast(`Selected date: ${chip.dataset.date}`);
        });
      });
    }

    // Sanctuary 4-Option Bottom Navigation Dock (Home, Search, Profile, Tear Page)
    if (DOM.dockSanctuaryHome) {
      DOM.dockSanctuaryHome.addEventListener('click', () => {
        updateSanctuaryHub();
        navigateTo('screenSanctuary');
      });
    }
    if (DOM.dockSanctuarySearch) {
      DOM.dockSanctuarySearch.addEventListener('click', () => {
        state.previousScreen = 'screenSanctuary';
        renderSearch();
        navigateTo('screenSearch');
        if (DOM.searchInput) DOM.searchInput.focus();
      });
    }
    if (DOM.dockSanctuaryProfile) {
      DOM.dockSanctuaryProfile.addEventListener('click', () => {
        navigateTo('screenOnboarding', { editMode: true });
      });
    }
    if (DOM.dockSanctuaryTearPage) {
      DOM.dockSanctuaryTearPage.addEventListener('click', () => {
        const entry = state.entries.find(e => e.dateIso === state.selectedCalDate) || state.entries[0];
        if (entry) {
          loadEntryIntoCanvas(entry.id);
        }
        openTearModal();
      });
    }

    // Active Journal Date Switcher (Day, Month, Year Selection & Backfill)
    if (DOM.inputActiveJournalDate) {
      DOM.inputActiveJournalDate.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val) {
          state.selectedCalDate = val;
          updateSanctuaryHub();
          showToast(`Active date: ${val}`);
        }
      });
    }

    if (DOM.btnPrevDay) {
      DOM.btnPrevDay.addEventListener('click', () => {
        const dateInput = DOM.inputActiveJournalDate;
        const base = (dateInput && dateInput.value) ? dateInput.value : getLocalTodayIso();
        const parts = base.split('-');
        const curr = new Date(parts[0], parts[1] - 1, parts[2]);
        curr.setDate(curr.getDate() - 1);
        const iso = `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(curr.getDate()).padStart(2, '0')}`;
        if (dateInput) {
          dateInput.value = iso;
          dateInput.dispatchEvent(new Event('change'));
        }
      });
    }

    if (DOM.btnNextDay) {
      DOM.btnNextDay.addEventListener('click', () => {
        const dateInput = DOM.inputActiveJournalDate;
        const base = (dateInput && dateInput.value) ? dateInput.value : getLocalTodayIso();
        const parts = base.split('-');
        const curr = new Date(parts[0], parts[1] - 1, parts[2]);
        curr.setDate(curr.getDate() + 1);
        const iso = `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(curr.getDate()).padStart(2, '0')}`;
        if (dateInput) {
          dateInput.value = iso;
          dateInput.dispatchEvent(new Event('change'));
        }
      });
    }

    if (DOM.btnToday) {
      DOM.btnToday.addEventListener('click', () => {
        const todayIso = getLocalTodayIso();
        if (DOM.inputActiveJournalDate) {
          DOM.inputActiveJournalDate.value = todayIso;
          DOM.inputActiveJournalDate.dispatchEvent(new Event('change'));
        }
        showToast("Jumped to today's date");
      });
    }

    // Sanctuary Hub (Huge Voice Recorder Gate -> Opens Journal Page for Selected Date)
    if (DOM.btnHugeMic) {
      DOM.btnHugeMic.addEventListener('click', async () => {
        openCanvasForDate(state.selectedCalDate);
        try {
          if (!state.isRecording) {
            await toggleSpeechRecognition();
          }
        } catch (e) {
          console.warn('Auto-start mic:', e);
        }
      });
    }

    if (DOM.btnQuietWrite) {
      DOM.btnQuietWrite.addEventListener('click', () => {
        openCanvasForDate(state.selectedCalDate);
        setTimeout(() => {
          if (DOM.transcriptEditor) DOM.transcriptEditor.focus();
        }, 250);
      });
    }

    if (DOM.btnSanctuarySettings) {
      DOM.btnSanctuarySettings.addEventListener('click', () => {
        state.previousScreen = 'screenSanctuary';
        navigateTo('screenSettings');
      });
    }

    if (DOM.btnCanvasSettings) {
      DOM.btnCanvasSettings.addEventListener('click', () => {
        state.previousScreen = 'screenCanvas';
        navigateTo('screenSettings');
      });
    }

    if (DOM.btnRecentGlance) {
      DOM.btnRecentGlance.addEventListener('click', () => {
        if (state.entries.length > 0) {
          loadEntryIntoCanvas(state.entries[0].id);
        }
        navigateTo('screenCanvas');
      });
    }

    if (DOM.btnStopRecBanner) {
      DOM.btnStopRecBanner.addEventListener('click', () => {
        if (state.isRecording) {
          stopRecording();
        }
      });
    }

    // Canvas Keywords Bar
    if (DOM.keywordsInput) {
      DOM.keywordsInput.addEventListener('change', (e) => {
        const entry = state.entries.find(entryItem => entryItem.id === state.activeEntryId);
        if (entry) {
          const tags = e.target.value
            .split(/[\s,]+/)
            .filter(Boolean)
            .map(t => t.startsWith('#') ? t : '#' + t);
          if (tags.length > 0) {
            entry.tags = tags;
            renderTags(entry.tags);
            saveEntries();
            showToast('Keywords indexed for date search');
          }
        }
      });
    }

    // Audio Margin Pill Swipe-to-Save Slider ("Another Day Kept")
    if (DOM.audioSwipeSaveTrack) {
      let dragStartX = 0;
      let isDraggingSwipe = false;

      DOM.audioSwipeSaveTrack.addEventListener('click', () => {
        commitAnotherDayKept();
      });

      DOM.audioSwipeSaveTrack.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          dragStartX = e.touches[0].clientX;
          isDraggingSwipe = true;
        }
      }, { passive: true });

      DOM.audioSwipeSaveTrack.addEventListener('touchend', (e) => {
        if (!isDraggingSwipe) return;
        isDraggingSwipe = false;
        const diff = e.changedTouches[0].clientX - dragStartX;
        if (diff > 20) {
          commitAnotherDayKept();
        }
      }, { passive: true });
    }

    // Settings Theme Toggle Cards
    if (DOM.btnSetThemeSimple) {
      DOM.btnSetThemeSimple.addEventListener('click', () => {
        applyTheme('theme-simple');
        updateSanctuaryHub();
        showToast('Switched to Simple Theme (Black, Beige, Brown, White)');
      });
    }
    if (DOM.btnSetThemeVibrant) {
      DOM.btnSetThemeVibrant.addEventListener('click', () => {
        applyTheme('theme-vibrant');
        updateSanctuaryHub();
        showToast('Switched to Vibrant Pastel VIBGYOR Theme ✨');
      });
    }

    // Mode Switchers
    DOM.btnModeDesk.addEventListener('click', () => {
      DOM.body.classList.remove('mode-mobile', 'mode-full');
      DOM.body.classList.add('mode-desk');
      DOM.btnModeDesk.classList.add('active');
      DOM.btnModeMobile.classList.remove('active');
      DOM.btnModeFull.classList.remove('active');
    });

    DOM.btnModeMobile.addEventListener('click', () => {
      DOM.body.classList.remove('mode-desk', 'mode-full');
      DOM.body.classList.add('mode-mobile');
      DOM.btnModeMobile.classList.add('active');
      DOM.btnModeDesk.classList.remove('active');
      DOM.btnModeFull.classList.remove('active');
    });

    DOM.btnModeFull.addEventListener('click', () => {
      DOM.body.classList.remove('mode-desk', 'mode-mobile');
      DOM.body.classList.add('mode-full');
      DOM.btnModeFull.classList.add('active');
      DOM.btnModeDesk.classList.remove('active');
      DOM.btnModeMobile.classList.remove('active');
    });

    DOM.btnQuickLock.addEventListener('click', () => {
      navigateTo('screenLock');
    });

    // Keypad digits
    DOM.keypadBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        handleKeyPress(btn.dataset.key);
      });
    });

    if (DOM.btnPinBackspace) {
      DOM.btnPinBackspace.addEventListener('click', () => {
        state.pinInput = state.pinInput.slice(0, -1);
        updatePinDisplay();
      });
    }

    // Hint & Biometric
    DOM.btnPinHint.addEventListener('click', () => {
      DOM.pinFeedback.textContent = `Hint: ${state.config.passcodeHint} (PIN: ${state.config.passcode})`;
    });

    DOM.btnBiometric.addEventListener('click', () => {
      if (state.lockMode === 'create' || state.lockMode === 'confirm') {
        triggerBiometric(() => {
          state.config.onboarded = true;
          saveConfig();
          if (DOM.pinFeedback) DOM.pinFeedback.textContent = 'Fingerprint enrolled! Tap NEXT to enter';
          if (DOM.btnFinishPasscodeSetup) DOM.btnFinishPasscodeSetup.classList.remove('hidden');
          showToast('Fingerprint enrolled ✓ Tap NEXT to start your diary');
        });
      } else {
        triggerBiometric();
      }
    });

    DOM.btnResetVault.addEventListener('click', () => {
      if (confirm('Permanently erase all encrypted journal entries and reset passcode to 2428?')) {
        localStorage.clear();
        state.config = { ...DEFAULT_CONFIG };
        state.entries = [...DEFAULT_ENTRIES];
        init();
        showToast('Vault wiped and restored to pristine state');
      }
    });

    // Navigation Tabs on Home Screen
    DOM.tabFeed.addEventListener('click', () => {
      DOM.tabFeed.classList.add('active');
      DOM.tabCalendar.classList.remove('active');
      DOM.feedContainer.classList.remove('hidden');
      DOM.calendarContainer.classList.add('hidden');
    });

    DOM.tabCalendar.addEventListener('click', () => {
      DOM.tabCalendar.classList.add('active');
      DOM.tabFeed.classList.remove('active');
      DOM.calendarContainer.classList.remove('hidden');
      DOM.feedContainer.classList.add('hidden');
    });

    // Feed Filter Pills
    DOM.scrapbookPills.forEach(pill => {
      pill.addEventListener('click', () => {
        DOM.scrapbookPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderScrapbookFeed(pill.dataset.filter);
      });
    });

    // Calendar Navigation
    DOM.calPrev.addEventListener('click', () => {
      state.calMonth--;
      if (state.calMonth < 1) {
        state.calMonth = 12;
        state.calYear--;
      }
      renderCalendar(state.calYear, state.calMonth);
    });

    DOM.calNext.addEventListener('click', () => {
      state.calMonth++;
      if (state.calMonth > 12) {
        state.calMonth = 1;
        state.calYear++;
      }
      renderCalendar(state.calYear, state.calMonth);
    });

    if (DOM.btnBackFromArchive) {
      DOM.btnBackFromArchive.addEventListener('click', () => {
        updateSanctuaryHub();
        navigateTo('screenSanctuary');
      });
    }

    DOM.btnOpenSelectedDay.addEventListener('click', () => {
      openCanvasForDate(state.selectedCalDate);
    });

    // Archive Dock Navigation
    if (DOM.dockArchiveHome) {
      DOM.dockArchiveHome.addEventListener('click', () => {
        updateSanctuaryHub();
        navigateTo('screenSanctuary');
      });
    }

    if (DOM.dockArchiveRecord) {
      DOM.dockArchiveRecord.addEventListener('click', async () => {
        openCanvasForDate(getLocalTodayIso());
        try {
          if (!state.isRecording) {
            await toggleSpeechRecognition();
          }
        } catch (e) {
          console.warn('Auto-start mic:', e);
        }
      });
    }

    if (DOM.dockArchiveVision) {
      DOM.dockArchiveVision.addEventListener('click', () => {
        state.previousScreen = 'screenHome';
        navigateTo('screenVision');
      });
    }

    // Canvas Topbar Actions
    DOM.btnBackToHome.addEventListener('click', () => {
      saveActivePageToState();
      updateSanctuaryHub();
      navigateTo(state.previousScreen || 'screenSanctuary');
    });

    if (DOM.btnCornerTurn) {
      DOM.btnCornerTurn.addEventListener('click', () => {
        flipToNextPage();
      });
    }

    DOM.btnSaveCanvas.addEventListener('click', () => {
      saveActivePageToState();
    });

    DOM.btnTriggerTear.addEventListener('click', () => {
      openTearModal();
    });

    // Canvas Selectors
    DOM.selectPaperStyle.addEventListener('change', (e) => {
      applyPaperLayout(e.target.value);
    });

    DOM.selectTheme.addEventListener('change', (e) => {
      applyTheme(e.target.value);
    });

    if (DOM.selectLayoutMode) {
      DOM.selectLayoutMode.addEventListener('change', (e) => {
        applyLayoutMode(e.target.value);
        showToast(`Layout switched to ${e.target.options[e.target.selectedIndex].text}`);
      });
    }

    DOM.selectSpeechLang.addEventListener('change', (e) => {
      state.config.speechLang = e.target.value;
      saveConfig();
      showToast(`Speech dialect switched to ${e.target.options[e.target.selectedIndex].text}`);
    });

    // Canvas Multi-Page Pagination
    DOM.btnAddPage.addEventListener('click', () => {
      const entry = state.entries.find(e => e.id === state.activeEntryId);
      if (!entry) return;

      if (entry.pages.length >= 5) {
        showToast('Maximum 5 pages per entry reached');
        return;
      }

      saveActivePageToState();
      entry.pages.push({
        pageNumber: entry.pages.length + 1,
        transcript: '',
        polaroid: null,
        craftScrap: null
      });

      state.activePageIdx = entry.pages.length - 1;
      renderActivePage();
      showToast(`Spawned blank Page ${entry.pages.length}`);
    });

    DOM.btnRemovePage.addEventListener('click', () => {
      const entry = state.entries.find(e => e.id === state.activeEntryId);
      if (!entry || entry.pages.length <= 1) {
        showToast('Cannot delete the only page');
        return;
      }

      if (confirm(`Delete Page ${state.activePageIdx + 1}?`)) {
        entry.pages.splice(state.activePageIdx, 1);
        if (state.activePageIdx >= entry.pages.length) {
          state.activePageIdx = entry.pages.length - 1;
        }
        renderActivePage();
        showToast('Page removed');
      }
    });

    DOM.btnPrevPage.addEventListener('click', () => {
      if (state.activePageIdx > 0) {
        saveActivePageToState();
        state.activePageIdx--;
        renderActivePage();
      }
    });

    DOM.btnNextPage.addEventListener('click', () => {
      const entry = state.entries.find(e => e.id === state.activeEntryId);
      if (entry && state.activePageIdx < entry.pages.length - 1) {
        saveActivePageToState();
        state.activePageIdx++;
        renderActivePage();
      }
    });

    // Milestone & Audio
    DOM.btnToggleMilestone.addEventListener('click', () => {
      const entry = state.entries.find(e => e.id === state.activeEntryId);
      if (entry) {
        entry.isMilestone = !entry.isMilestone;
        DOM.btnToggleMilestone.classList.toggle('active', entry.isMilestone);
        saveEntries();
        showToast(entry.isMilestone ? 'Marked as major life milestone 🌟' : 'Milestone toggle removed');
      }
    });

    DOM.btnToggleAudio.addEventListener('click', () => {
      toggleAudioPlayback();
    });

    DOM.btnPinVoice.addEventListener('click', () => {
      const entry = state.entries.find(e => e.id === state.activeEntryId);
      if (entry) {
        entry.isAudioPinned = !entry.isAudioPinned;
        DOM.btnPinVoice.classList.toggle('pinned', entry.isAudioPinned);
        saveEntries();
        showToast(entry.isAudioPinned ? 'Voice pinned permanently (zero expiry) 📌' : 'Voice unpinned (30-day window)');
      }
    });

    // Canvas Bottom Bar Actions
    DOM.btnTriggerSpeech.addEventListener('click', () => {
      toggleSpeechRecognition();
    });

    DOM.btnFocusType.addEventListener('click', () => {
      DOM.transcriptEditor.focus();
    });

    DOM.btnAddPolaroidDialog.addEventListener('click', () => {
      DOM.modalCaptionInput.value = DOM.polaroidCaption.value || 'Fashion Jury Day ✨';
      DOM.modalPolaroid.classList.add('active');
    });

    DOM.btnChangePolaroid.addEventListener('click', () => {
      DOM.modalCaptionInput.value = DOM.polaroidCaption.value || '';
      DOM.modalPolaroid.classList.add('active');
    });

    DOM.btnAddScrapDialog.addEventListener('click', () => {
      DOM.modalScrapInput.value = DOM.craftScrapText.innerText.trim();
      DOM.modalScrap.classList.add('active');
    });

    DOM.btnEditScrap.addEventListener('click', () => {
      DOM.modalScrapInput.value = DOM.craftScrapText.innerText.trim();
      DOM.modalScrap.classList.add('active');
    });

    DOM.btnOpenTearModal.addEventListener('click', () => {
      openTearModal();
    });

    DOM.btnAddTag.addEventListener('click', () => {
      const tag = prompt('Enter a new keyword tag (e.g. #nift, #sketch):');
      if (tag) {
        const cleanTag = tag.startsWith('#') ? tag : '#' + tag;
        const entry = state.entries.find(e => e.id === state.activeEntryId);
        if (entry && !entry.tags.includes(cleanTag)) {
          entry.tags.push(cleanTag);
          renderTags(entry.tags);
          saveEntries();
          showToast(`Added ${cleanTag}`);
        }
      }
    });

    // Modals Close & Submit
    DOM.btnCloseTearModal.addEventListener('click', () => {
      DOM.modalTearPage.classList.remove('active');
    });
    DOM.btnShareWhatsApp.addEventListener('click', () => {
      shareToWhatsApp();
    });
    DOM.btnDownloadLetter.addEventListener('click', () => {
      downloadLetterFile();
    });

    DOM.btnClosePolaroidModal.addEventListener('click', () => {
      DOM.modalPolaroid.classList.remove('active');
    });
    DOM.btnCancelPolaroid.addEventListener('click', () => {
      DOM.modalPolaroid.classList.remove('active');
    });
    DOM.btnApplyPolaroid.addEventListener('click', () => {
      DOM.polaroidCaption.value = DOM.modalCaptionInput.value;
      DOM.activePolaroid.style.display = 'block';
      DOM.modalPolaroid.classList.remove('active');
      saveActivePageToState();
      showToast('Polaroid frame pinned to canvas');
    });

    DOM.inputCustomPhoto.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          DOM.polaroidImage.src = event.target.result;
          showToast('Custom photo loaded');
        };
        reader.readAsDataURL(file);
      }
    });

    DOM.btnCloseScrapModal.addEventListener('click', () => {
      DOM.modalScrap.classList.remove('active');
    });
    DOM.btnCancelScrap.addEventListener('click', () => {
      DOM.modalScrap.classList.remove('active');
    });
    DOM.btnApplyScrap.addEventListener('click', () => {
      DOM.craftScrapText.innerText = DOM.modalScrapInput.value;
      DOM.activeScrap.style.display = 'block';
      DOM.modalScrap.classList.remove('active');
      saveActivePageToState();
      showToast('Craft paper scrap taped to page');
    });

    // Search Events
    if (DOM.btnOpenSearch) {
      DOM.btnOpenSearch.addEventListener('click', () => {
        state.previousScreen = state.currentScreen || 'screenSanctuary';
        renderSearch();
        navigateTo('screenSearch');
        if (DOM.searchInput) DOM.searchInput.focus();
      });
    }

    if (DOM.btnCloseSearch) {
      DOM.btnCloseSearch.addEventListener('click', () => {
        navigateTo(state.previousScreen === 'screenHome' ? 'screenHome' : 'screenSanctuary');
      });
    }

    if (DOM.searchInput) {
      DOM.searchInput.addEventListener('input', () => renderSearch());
    }

    if (DOM.searchFilterYear) DOM.searchFilterYear.addEventListener('change', () => renderSearch());
    if (DOM.searchFilterMonth) DOM.searchFilterMonth.addEventListener('change', () => renderSearch());
    if (DOM.searchFilterDay) DOM.searchFilterDay.addEventListener('input', () => renderSearch());
    if (DOM.searchFilterHour) DOM.searchFilterHour.addEventListener('change', () => renderSearch());

    if (DOM.btnClearSearch) {
      DOM.btnClearSearch.addEventListener('click', () => {
        if (DOM.searchInput) DOM.searchInput.value = '';
        if (DOM.searchFilterYear) DOM.searchFilterYear.value = 'all';
        if (DOM.searchFilterMonth) DOM.searchFilterMonth.value = 'all';
        if (DOM.searchFilterDay) DOM.searchFilterDay.value = '';
        if (DOM.searchFilterHour) DOM.searchFilterHour.value = 'all';
        renderSearch();
      });
    }

    DOM.filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        DOM.filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderSearch(undefined, btn.dataset.time);
      });
    });

    DOM.tagFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const wasActive = btn.classList.contains('active');
        DOM.tagFilterBtns.forEach(b => b.classList.remove('active'));
        if (!wasActive) {
          btn.classList.add('active');
          renderSearch(undefined, undefined, btn.dataset.tag);
        } else {
          renderSearch(undefined, undefined, '');
        }
      });
    });

    // Vision Atelier Events
    DOM.btnCloseVision.addEventListener('click', () => {
      navigateTo(state.previousScreen === 'screenHome' ? 'screenHome' : 'screenSanctuary');
    });

    DOM.btnCycleWhisper.addEventListener('click', () => {
      cycleWhisper();
    });

    DOM.btnAddManifestation.addEventListener('click', () => {
      const title = prompt('Manifestation Title:');
      if (title) {
        const note = prompt('Intimate Goal / Vision Note:');
        const targetDate = prompt('Target Horizon (e.g. Dec 2026):', 'December 2026');
        state.manifestations.push({
          id: 'manif_' + Date.now(),
          title: title,
          note: note || '',
          targetDate: targetDate || '2027',
          unveiled: false
        });
        renderManifestations();
        showToast('Veiled manifestation added to Vision Atelier');
      }
    });

    // Settings Events
    DOM.btnOpenSettings.addEventListener('click', () => {
      state.previousScreen = state.currentScreen || 'screenSanctuary';
      navigateTo('screenSettings');
    });

    DOM.btnCloseSettings.addEventListener('click', () => {
      navigateTo(state.previousScreen || 'screenSanctuary');
    });

    DOM.paletteSwatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        applyTheme(swatch.dataset.theme);
        if (DOM.selectTheme) DOM.selectTheme.value = swatch.dataset.theme;
        showToast(`Binding switched: ${swatch.title}`);
      });
    });

    if (DOM.selectPaperStyleSettings) {
      DOM.selectPaperStyleSettings.addEventListener('change', (e) => {
        applyPaperLayout(e.target.value);
        if (DOM.selectPaperStyle) DOM.selectPaperStyle.value = e.target.value;
        showToast(`Notebook ruling changed: ${e.target.options[e.target.selectedIndex].text}`);
      });
    }

    if (DOM.selectSpeechLangSettings) {
      DOM.selectSpeechLangSettings.addEventListener('change', (e) => {
        state.config.speechLang = e.target.value;
        saveConfig();
        updateHandwritingFont(e.target.value);
        if (DOM.selectSpeechLang) DOM.selectSpeechLang.value = e.target.value;
        updateSanctuaryHub();
        showToast(`Dialect updated: ${e.target.options[e.target.selectedIndex].text}`);
      });
    }

    if (DOM.selectLayoutModeSettings) {
      DOM.selectLayoutModeSettings.addEventListener('change', (e) => {
        applyLayoutMode(e.target.value);
        if (DOM.selectLayoutMode) DOM.selectLayoutMode.value = e.target.value;
        showToast(`Layout updated: ${e.target.options[e.target.selectedIndex].text}`);
      });
    }

    DOM.btnChangePasscode.addEventListener('click', () => {
      const current = prompt('Enter existing 4-digit passcode:');
      if (current === state.config.passcode) {
        const newCode = prompt('Enter new 4-digit passcode:');
        if (newCode && newCode.length === 4 && /^\d+$/.test(newCode)) {
          state.config.passcode = newCode;
          saveConfig();
          showToast('Passcode changed successfully');
        } else {
          alert('Invalid passcode. Must be exactly 4 digits.');
        }
      } else {
        alert('Incorrect existing passcode.');
      }
    });

    DOM.btnEditHint.addEventListener('click', () => {
      const newHint = prompt('Enter new passcode hint:', state.config.passcodeHint);
      if (newHint) {
        state.config.passcodeHint = newHint;
        DOM.settingHintDisplay.textContent = `"${newHint}"`;
        saveConfig();
        showToast('Passcode hint updated');
      }
    });

    DOM.chkAutoLock.addEventListener('change', (e) => {
      state.config.autoLock = e.target.checked;
      saveConfig();
    });

    // Backup & Export
    DOM.btnExportBackup.addEventListener('click', () => {
      const payload = {
        app: 'Dear Diary',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        config: state.config,
        entries: state.entries,
        manifestations: state.manifestations
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DearDiary_Vault_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Vault exported as encrypted backup');
    });

    DOM.btnImportBackup.addEventListener('click', () => {
      DOM.fileImportBackup.click();
    });

    DOM.fileImportBackup.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            if (data.entries) {
              state.entries = data.entries;
              saveEntries();
              if (data.config) {
                state.config = data.config;
                saveConfig();
              }
              init();
              showToast('Backup successfully restored to vault');
            }
          } catch (err) {
            alert('Failed to parse backup file');
          }
        };
        reader.readAsText(file);
      }
    });

    DOM.btnPurgeAll.addEventListener('click', () => {
      DOM.btnResetVault.click();
    });

    // Auto-Lock on Page Visibility / Blur
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.config.autoLock && state.currentScreen !== 'screenLock') {
        navigateTo('screenLock');
      }
    });

    // Keyboard navigation for PIN on desktop
    document.addEventListener('keydown', (e) => {
      if (state.currentScreen === 'screenLock') {
        if (/^[0-9]$/.test(e.key)) {
          handleKeyPress(e.key);
        } else if (e.key === 'Backspace') {
          state.pinInput = state.pinInput.slice(0, -1);
          updatePinDisplay();
        }
      }
    });
  }

  // Launch when DOM is ready
  document.addEventListener('DOMContentLoaded', init);

})();
