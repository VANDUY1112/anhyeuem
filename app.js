(() => {
  "use strict";

  const STORAGE_CONFIG_KEY = "anhyeuem_gift_config_v1";
  const STORAGE_OPENED_KEY = "anhyeuem_opened_gifts_v1";

  /* ==================== TIỆN ÍCH CHUNG & CẤU HÌNH ==================== */
  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeBase64Utf8(base64Url) {
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "===".slice((base64.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function loadInitialConfig() {
    const base = cloneDeep(window.GIFT_CONFIG);

    // Ưu tiên link chia sẻ #gift=...
    if (window.location.hash.startsWith("#gift=")) {
      try {
        const raw = window.location.hash.slice(6);
        const parsed = JSON.parse(decodeBase64Utf8(raw));
        return mergeConfig(base, parsed);
      } catch (err) {
        console.warn("Không thể đọc dữ liệu chia sẻ từ URL:", err);
      }
    }

    // Tiếp theo ưu tiên bản đã tùy chỉnh lưu trong localStorage
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        return mergeConfig(base, JSON.parse(saved));
      }
    } catch (err) {
      console.warn("Không thể đọc cấu hình đã lưu:", err);
    }

    return base;
  }

  function mergeConfig(base, incoming) {
    const merged = { ...base, ...incoming };
    if (Array.isArray(incoming.christmasGifts)) {
      merged.christmasGifts = base.christmasGifts.map((item, idx) => ({
        ...item,
        ...(incoming.christmasGifts[idx] || {})
      }));
    }
    if (Array.isArray(incoming.tetGifts)) {
      merged.tetGifts = base.tetGifts.map((item, idx) => ({
        ...item,
        ...(incoming.tetGifts[idx] || {})
      }));
    }
    if (incoming.finalLetter) {
      merged.finalLetter = { ...base.finalLetter, ...incoming.finalLetter };
    }
    return merged;
  }

  function loadOpenedSet() {
    try {
      const raw = localStorage.getItem(STORAGE_OPENED_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function saveOpenedSet(set) {
    try {
      localStorage.setItem(STORAGE_OPENED_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ==================== TRẠNG THÁI ỨNG DỤNG ==================== */
  let config = loadInitialConfig();
  let openedGifts = loadOpenedSet();
  let currentSeason = config.defaultSeason === "tet" ? "tet" : "christmas";
  let isIntroOpen = true;
  let countdownMode = currentSeason === "tet" ? "lunar" : "solar"; // "solar" | "lunar"

  /* ==================== THAM CHIẾU DOM ==================== */
  const el = {
    body: document.body,
    canvas: document.getElementById("sceneCanvas"),
    introStage: document.getElementById("introStage"),
    worldStage: document.getElementById("worldStage"),
    introHeadline: document.getElementById("introHeadline"),
    introSubtext: document.getElementById("introSubtext"),
    openGiftBtn: document.getElementById("openGiftBtn"),
    coupleSender: document.getElementById("coupleSender"),
    coupleRecipient: document.getElementById("coupleRecipient"),
    btnChristmas: document.getElementById("btnChristmas"),
    btnTet: document.getElementById("btnTet"),
    autoRotateBtn: document.getElementById("autoRotateBtn"),
    resetViewBtn: document.getElementById("resetViewBtn"),
    scenicBtn: document.getElementById("scenicBtn"),
    exitScenicBtn: document.getElementById("exitScenicBtn"),
    fireworksBtn: document.getElementById("fireworksBtn"),
    musicToggleBtn: document.getElementById("musicToggleBtn"),
    musicLabel: document.getElementById("musicLabel"),
    customizeBtn: document.getElementById("customizeBtn"),
    sceneSeasonBadge: document.getElementById("sceneSeasonBadge"),
    sceneTitle: document.getElementById("sceneTitle"),
    sceneHint: document.getElementById("sceneHint"),
    ornamentsLayer: document.getElementById("interactiveOrnaments"),
    openedCount: document.getElementById("openedCount"),
    totalCount: document.getElementById("totalCount"),
    progressFill: document.getElementById("progressFill"),
    finalLetterBtn: document.getElementById("finalLetterBtn"),
    finalLetterBtnText: document.getElementById("finalLetterBtnText"),
    // Counters
    loveStartLabel: document.getElementById("loveStartLabel"),
    loveDays: document.getElementById("loveDays"),
    loveHours: document.getElementById("loveHours"),
    loveMinutes: document.getElementById("loveMinutes"),
    loveSeconds: document.getElementById("loveSeconds"),
    countdownHeading: document.getElementById("countdownHeading"),
    countdownTargetLabel: document.getElementById("countdownTargetLabel"),
    switchCountdownBtn: document.getElementById("switchCountdownBtn"),
    countdownGrid: document.getElementById("countdownGrid"),
    countdownMessage: document.getElementById("countdownMessage"),
    cdDays: document.getElementById("cdDays"),
    cdHours: document.getElementById("cdHours"),
    cdMinutes: document.getElementById("cdMinutes"),
    cdSeconds: document.getElementById("cdSeconds"),
    // Gift modal
    giftModal: document.getElementById("giftModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    modalIcon: document.getElementById("modalIcon"),
    modalBadge: document.getElementById("modalBadge"),
    modalTitle: document.getElementById("modalTitle"),
    modalSubtitle: document.getElementById("modalSubtitle"),
    modalMessage: document.getElementById("modalMessage"),
    modalPromise: document.getElementById("modalPromise"),
    modalNextBtn: document.getElementById("modalNextBtn"),
    // Letter modal
    letterModal: document.getElementById("letterModal"),
    closeLetterBtn: document.getElementById("closeLetterBtn"),
    letterHeading: document.getElementById("letterHeading"),
    letterSalutation: document.getElementById("letterSalutation"),
    letterBody: document.getElementById("letterBody"),
    letterClosing: document.getElementById("letterClosing"),
    letterSignature: document.getElementById("letterSignature"),
    // Customize drawer
    customizeDrawer: document.getElementById("customizeDrawer"),
    closeDrawerBtn: document.getElementById("closeDrawerBtn"),
    customizeForm: document.getElementById("customizeForm"),
    inputSender: document.getElementById("inputSender"),
    inputRecipient: document.getElementById("inputRecipient"),
    inputLoveDate: document.getElementById("inputLoveDate"),
    inputDefaultSeason: document.getElementById("inputDefaultSeason"),
    inputIntroHeadline: document.getElementById("inputIntroHeadline"),
    giftMessagesEditor: document.getElementById("giftMessagesEditor"),
    inputFinalLetter: document.getElementById("inputFinalLetter"),
    copyShareLinkBtn: document.getElementById("copyShareLinkBtn"),
    resetConfigBtn: document.getElementById("resetConfigBtn"),
    shareFeedback: document.getElementById("shareFeedback")
  };

  /* ==================== HỘP NHẠC WEB AUDIO (KHÔNG CẦN FILE NGOÀI) ==================== */
  class MusicBoxSynth {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.timer = null;
      this.step = 0;

      // Giai điệu nhẹ nhàng kiểu hộp nhạc (tần số Hz)
      this.christmasNotes = [
        [392.0, 0.45], [523.25, 0.45], [523.25, 0.25], [587.33, 0.25],
        [523.25, 0.25], [493.88, 0.25], [440.0, 0.45], [440.0, 0.45],
        [440.0, 0.45], [587.33, 0.45], [587.33, 0.25], [659.25, 0.25],
        [587.33, 0.25], [523.25, 0.25], [493.88, 0.45], [392.0, 0.45],
        [392.0, 0.45], [659.25, 0.45], [659.25, 0.25], [698.46, 0.25],
        [659.25, 0.25], [587.33, 0.25], [523.25, 0.45], [440.0, 0.45],
        [392.0, 0.25], [392.0, 0.25], [440.0, 0.45], [587.33, 0.45],
        [493.88, 0.45], [523.25, 0.9]
      ];

      // Giai điệu ngũ cung xuân ấm áp, dịu dàng cho chế độ Tết
      this.tetNotes = [
        [523.25, 0.4], [659.25, 0.4], [783.99, 0.55], [659.25, 0.3],
        [587.33, 0.4], [523.25, 0.4], [440.0, 0.65], [392.0, 0.45],
        [440.0, 0.4], [523.25, 0.4], [587.33, 0.55], [659.25, 0.35],
        [587.33, 0.4], [523.25, 0.4], [523.25, 0.8],
        [783.99, 0.4], [880.0, 0.4], [783.99, 0.4], [659.25, 0.4],
        [587.33, 0.4], [659.25, 0.4], [523.25, 0.85]
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playTone(freq, duration = 0.5, gainLevel = 0.06) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.45);

      osc1.connect(gain);
      osc2.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration * 1.5);
      osc2.stop(now + duration * 1.5);
    }

    playSparkleChime() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.55, 0.07), idx * 95);
      });
    }

    scheduleNext() {
      if (!this.isPlaying) return;
      const score = currentSeason === "tet" ? this.tetNotes : this.christmasNotes;
      const [freq, dur] = score[this.step % score.length];
      this.playTone(freq, dur, 0.052);
      this.step += 1;
      this.timer = setTimeout(() => this.scheduleNext(), dur * 1000);
    }

    start() {
      if (this.isPlaying) return;
      if (!this.ensureContext()) return;
      this.isPlaying = true;
      this.step = 0;
      this.scheduleNext();
      updateMusicUI(true);
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      updateMusicUI(false);
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
    }

    onSeasonChanged() {
      if (this.isPlaying) {
        this.step = 0;
      }
    }
  }

  const musicBox = new MusicBoxSynth();

  function updateMusicUI(playing) {
    el.musicToggleBtn.setAttribute("aria-pressed", String(playing));
    el.musicToggleBtn.classList.toggle("is-playing", playing);
    el.musicLabel.textContent = playing ? "Đang phát" : "Bật nhạc";
  }

  /* ==================== KẾT NỐI ĐỘNG CƠ 3D WEBGL CHÂN THỰC ==================== */
  let giftOpenedDone = false;

  const scene3d = new window.LuxuryScene3D(el.canvas, {
    onGiftBoxClick: () => triggerOpenGiftBox()
  });

  // Đồng bộ vị trí nút quả châu / bao lì xì theo tọa độ 3D thật khi xoay cây
  scene3d.onFrameAnchors = (anchors) => {
    const nodes = el.ornamentsLayer.querySelectorAll(".ornament-node");
    anchors.forEach((pt, idx) => {
      const node = nodes[idx];
      if (!node) return;
      if (!pt.visible) {
        node.style.opacity = "0";
        node.style.pointerEvents = "none";
        return;
      }
      // Giữ gọn trong vùng an toàn giữa tiêu đề và counters-dock
      const clampedX = Math.max(12, Math.min(88, pt.x));
      const clampedY = Math.max(27, Math.min(68, pt.y));
      node.style.opacity = "1";
      node.style.pointerEvents = "auto";
      node.style.setProperty("--ox", `${clampedX.toFixed(2)}%`);
      node.style.setProperty("--oy", `${clampedY.toFixed(2)}%`);
    });
  };

  function triggerOpenGiftBox() {
    if (giftOpenedDone) return;
    giftOpenedDone = true;
    musicBox.playSparkleChime();
    musicBox.start();

    scene3d.openGiftBox(() => {
      el.introStage.classList.add("is-leaving");
      setTimeout(() => {
        isIntroOpen = false;
        el.introStage.hidden = true;
        el.worldStage.hidden = false;
        el.body.classList.remove("state-intro");
        scene3d.setMode(currentSeason);
        if (currentSeason === "tet") {
          scene3d.launchFirework(true);
        }
      }, 450);
    });
  }

  function initGiftBox3D() {
    el.openGiftBtn.addEventListener("click", triggerOpenGiftBox);
  }

  /* ==================== HIỂN THỊ CÁC MÓN QUÀ & LỜI CHÚC ==================== */
  function getAllGifts() {
    return [...config.christmasGifts, ...config.tetGifts];
  }

  function renderSeasonUI() {
    const isTet = currentSeason === "tet";
    el.body.classList.toggle("season-tet", isTet);
    el.body.classList.toggle("season-christmas", !isTet);

    el.btnChristmas.classList.toggle("is-active", !isTet);
    el.btnTet.classList.toggle("is-active", isTet);

    if (isTet) {
      el.sceneSeasonBadge.textContent = "Xuân Đinh Mùi 2027 • Giao Thừa";
      el.sceneTitle.textContent = "Cành Đào & Mai Vàng Sum Vầy";
      el.sceneHint.textContent = "Kéo để xoay 360°, cuộn để phóng to & chạm lì xì/đèn lồng mở lời chúc";
    } else {
      el.sceneSeasonBadge.textContent = "Giáng Sinh An Lành 2026";
      el.sceneTitle.textContent = "Cây Thông Điều Ước";
      el.sceneHint.textContent = "Kéo để xoay 360°, cuộn để phóng to & chạm quả châu mở lời chúc";
    }

    renderOrnaments();
    updateQuestProgress();
  }

  function renderOrnaments() {
    const list = currentSeason === "tet" ? config.tetGifts : config.christmasGifts;
    el.ornamentsLayer.innerHTML = "";

    list.forEach((gift, index) => {
      const isOpened = openedGifts.has(gift.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ornament-node variant-${gift.variant}${isOpened ? " is-opened" : ""}`;
      btn.style.setProperty("--ox", `${gift.position.x}%`);
      btn.style.setProperty("--oy", `${gift.position.y}%`);
      btn.style.setProperty("--delay", `${index * 0.45}s`);
      btn.setAttribute("aria-label", `Mở món quà: ${gift.badge}`);

      btn.innerHTML = `
        <span class="ornament-orb">
          <span aria-hidden="true">${gift.icon}</span>
          ${isOpened ? '<span class="ornament-check" aria-hidden="true">✓</span>' : ""}
        </span>
        <span class="ornament-label">${escapeHtml(gift.badge)}</span>
      `;

      btn.addEventListener("click", () => {
        const rect = btn.getBoundingClientRect();
        scene3d.spawnBurstAtScreen(rect.left + rect.width / 2, rect.top + rect.height / 2, false);
        musicBox.playSparkleChime();
        openGiftModal(gift);
      });

      el.ornamentsLayer.appendChild(btn);
    });
  }

  function updateQuestProgress() {
    const all = getAllGifts();
    const openedTotal = all.filter((g) => openedGifts.has(g.id)).length;
    const total = all.length;

    el.openedCount.textContent = String(openedTotal);
    el.totalCount.textContent = String(total);
    el.progressFill.style.width = `${Math.round((openedTotal / total) * 100)}%`;

    const unlocked = openedTotal >= total;
    el.finalLetterBtn.classList.toggle("is-unlocked", unlocked);
    el.finalLetterBtnText.textContent = unlocked
      ? "Mở Bức Thư Bí Mật ✨"
      : `Bức Thư Bí Mật (${openedTotal}/${total})`;
  }

  function openGiftModal(gift) {
    openedGifts.add(gift.id);
    saveOpenedSet(openedGifts);
    renderOrnaments();
    updateQuestProgress();

    el.modalIcon.textContent = gift.icon;
    el.modalBadge.textContent = gift.badge;
    el.modalTitle.textContent = gift.title;
    el.modalSubtitle.textContent = gift.subtitle;
    el.modalMessage.textContent = gift.message;
    el.modalPromise.textContent = gift.promise;
    el.giftModal.hidden = false;
  }

  function openFinalLetter() {
    const all = getAllGifts();
    const openedTotal = all.filter((g) => openedGifts.has(g.id)).length;

    if (openedTotal < all.length) {
      const remaining = all.length - openedTotal;
      const onOtherSeason =
        currentSeason === "christmas"
          ? config.tetGifts.some((g) => !openedGifts.has(g.id))
          : config.christmasGifts.some((g) => !openedGifts.has(g.id));

      el.modalIcon.textContent = "🔒";
      el.modalBadge.textContent = "Phong Ấn Thư Tình";
      el.modalTitle.textContent = "Bức Thư Cuối Đang Chờ Em";
      el.modalSubtitle.textContent = `Còn ${remaining} món quà bí mật chưa mở`;
      el.modalMessage.textContent = onOtherSeason
        ? `Em hãy mở hết các món quà ở cả không gian Đêm Giáng Sinh và Xuân Tết Sum Vầy (đổi qua lại ở thanh trên cùng) để mở khóa bức thư đặc biệt nhất nhé!`
        : `Chỉ còn ${remaining} món quà nhỏ nữa thôi là phong ấn sẽ tự động mở ra ngay!`;
      el.modalPromise.textContent = "Mỗi món quà là một mảnh ghép ký ức của hai đứa mình.";
      el.giftModal.hidden = false;
      return;
    }

    // Mở khóa Bức Thư Bí Mật + Pháo Hoa Trái Tim!
    scene3d.launchFirework(true);
    setTimeout(() => scene3d.launchFirework(true), 450);
    musicBox.playSparkleChime();

    el.letterHeading.textContent = config.finalLetter.title;
    el.letterSalutation.textContent = `${config.recipientName} thương mến,`;
    el.letterBody.innerHTML = config.finalLetter.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    el.letterClosing.textContent = config.finalLetter.closing;
    el.letterSignature.textContent = `${config.finalLetter.signature} (${config.senderName})`;

    el.letterModal.hidden = false;
  }

  /* ==================== BỘ ĐẾM NGÀY YÊU & ĐẾM NGƯỢC LỄ HỘI ==================== */
  function formatTwo(num) {
    return String(Math.max(0, Math.floor(num))).padStart(2, "0");
  }

  function getNextSolarNewYear(now) {
    const year = now.getFullYear();
    const target = new Date(`${year + 1}-01-01T00:00:00+07:00`);
    return { target, label: `Tết Dương Lịch ${year + 1} (01/01/${year + 1})` };
  }

  function getNextTetTarget(now) {
    // Mùng 1 Tết Đinh Mùi 2027 là 06/02/2027 (giờ Việt Nam +07:00)
    const tet2027 = new Date("2027-02-06T00:00:00+07:00");
    if (now < tet2027) {
      return { target: tet2027, label: "Mùng 1 Tết Đinh Mùi (06/02/2027)" };
    }
    const tet2028 = new Date("2028-01-26T00:00:00+07:00");
    return { target: tet2028, label: "Mùng 1 Tết Mậu Thân (26/01/2028)" };
  }

  function updateCounters() {
    const now = new Date();

    // 1. Bộ đếm ngày yêu
    const startParts = (config.loveStartDate || "2024-02-14").split("-");
    const startDate = new Date(
      Number(startParts[0]),
      Number(startParts[1]) - 1,
      Number(startParts[2]),
      0,
      0,
      0
    );
    const diffMs = Math.max(0, now.getTime() - startDate.getTime());
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    el.loveDays.textContent = days.toLocaleString("vi-VN");
    el.loveHours.textContent = formatTwo(hours);
    el.loveMinutes.textContent = formatTwo(minutes);
    el.loveSeconds.textContent = formatTwo(seconds);

    if (startParts.length === 3) {
      el.loveStartLabel.textContent = `Từ ${startParts[2]}/${startParts[1]}/${startParts[0]}`;
    }

    // 2. Đếm ngược Giao thừa / Tết
    const info = countdownMode === "lunar" ? getNextTetTarget(now) : getNextSolarNewYear(now);
    el.countdownHeading.textContent =
      countdownMode === "lunar" ? "Đếm Ngược Tết Nguyên Đán" : "Đếm Ngược Năm Mới";
    el.countdownTargetLabel.textContent = info.label;

    const remMs = info.target.getTime() - now.getTime();
    if (remMs <= 0) {
      el.countdownGrid.hidden = true;
      el.countdownMessage.hidden = false;
      el.countdownMessage.textContent = "Chúc Mừng Năm Mới An Khang & Hạnh Phúc! 🎆";
    } else {
      el.countdownGrid.hidden = false;
      el.countdownMessage.hidden = true;
      const remSec = Math.floor(remMs / 1000);
      el.cdDays.textContent = formatTwo(Math.floor(remSec / 86400));
      el.cdHours.textContent = formatTwo(Math.floor((remSec % 86400) / 3600));
      el.cdMinutes.textContent = formatTwo(Math.floor((remSec % 3600) / 60));
      el.cdSeconds.textContent = formatTwo(remSec % 60);
    }
  }

  /* ==================== CÁ NHÂN HÓA & XUẤT LINK CHIA SẺ ==================== */
  function syncPersonalizationText() {
    el.introHeadline.textContent = config.introHeadline;
    el.introSubtext.textContent = config.introSubtext;
    el.coupleSender.textContent = config.senderName;
    el.coupleRecipient.textContent = config.recipientName;
    scene3d.setRecipientName(config.recipientName);
  }

  function populateCustomizeDrawer() {
    el.inputSender.value = config.senderName;
    el.inputRecipient.value = config.recipientName;
    el.inputLoveDate.value = config.loveStartDate;
    el.inputDefaultSeason.value = config.defaultSeason;
    el.inputIntroHeadline.value = config.introHeadline;
    el.inputFinalLetter.value = config.finalLetter.paragraphs.join("\n");

    el.giftMessagesEditor.innerHTML = "";
    getAllGifts().forEach((gift) => {
      const wrap = document.createElement("div");
      wrap.className = "gift-editor-item";
      wrap.innerHTML = `
        <label for="edit-${gift.id}">${gift.icon} ${escapeHtml(gift.badge)} — ${escapeHtml(gift.title)}</label>
        <textarea id="edit-${gift.id}" data-gift-id="${gift.id}" rows="2">${escapeHtml(gift.message)}</textarea>
      `;
      el.giftMessagesEditor.appendChild(wrap);
    });
    el.shareFeedback.textContent = "";
  }

  function collectFormIntoConfig() {
    config.senderName = el.inputSender.value.trim() || "Anh";
    config.recipientName = el.inputRecipient.value.trim() || "Em Yêu";
    config.loveStartDate = el.inputLoveDate.value || "2024-02-14";
    config.defaultSeason = el.inputDefaultSeason.value === "tet" ? "tet" : "christmas";
    config.introHeadline =
      el.inputIntroHeadline.value.trim() || "Có một phép màu nhỏ dành riêng cho em";

    const lines = el.inputFinalLetter.value
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0) {
      config.finalLetter.paragraphs = lines;
    }

    const editors = el.giftMessagesEditor.querySelectorAll("textarea[data-gift-id]");
    editors.forEach((ta) => {
      const id = ta.getAttribute("data-gift-id");
      const target = getAllGifts().find((g) => g.id === id);
      if (target && ta.value.trim()) {
        target.message = ta.value.trim();
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==================== GẮN SỰ KIỆN ==================== */
  function bindEvents() {
    el.btnChristmas.addEventListener("click", () => {
      if (currentSeason === "christmas") return;
      currentSeason = "christmas";
      countdownMode = "solar";
      scene3d.setMode("christmas");
      musicBox.onSeasonChanged();
      renderSeasonUI();
      updateCounters();
    });

    el.btnTet.addEventListener("click", () => {
      if (currentSeason === "tet") return;
      currentSeason = "tet";
      countdownMode = "lunar";
      scene3d.setMode("tet");
      musicBox.onSeasonChanged();
      renderSeasonUI();
      updateCounters();
      scene3d.launchFirework(true);
    });

    el.autoRotateBtn.addEventListener("click", () => {
      const next = !scene3d.userAutoRotate;
      scene3d.setAutoRotate(next);
      el.autoRotateBtn.setAttribute("aria-pressed", String(next));
      el.autoRotateBtn.classList.toggle("is-playing", next);
    });

    el.resetViewBtn.addEventListener("click", () => {
      scene3d.resetCameraView();
    });

    const toggleScenic = (forceState) => {
      const next = typeof forceState === "boolean" ? forceState : !el.body.classList.contains("is-scenic");
      el.body.classList.toggle("is-scenic", next);
      el.scenicBtn.setAttribute("aria-pressed", String(next));
      el.exitScenicBtn.hidden = !next;
    };
    el.scenicBtn.addEventListener("click", () => toggleScenic(true));
    el.exitScenicBtn.addEventListener("click", () => toggleScenic(false));

    el.fireworksBtn.addEventListener("click", () => {
      scene3d.launchFirework(true);
      setTimeout(() => scene3d.launchFirework(false), 240);
      musicBox.playSparkleChime();
    });

    el.musicToggleBtn.addEventListener("click", () => {
      musicBox.toggle();
    });

    el.switchCountdownBtn.addEventListener("click", () => {
      countdownMode = countdownMode === "lunar" ? "solar" : "lunar";
      updateCounters();
    });

    el.finalLetterBtn.addEventListener("click", openFinalLetter);

    // Đóng modal quà
    const closeGiftModal = () => {
      el.giftModal.hidden = true;
    };
    el.closeModalBtn.addEventListener("click", closeGiftModal);
    el.modalNextBtn.addEventListener("click", closeGiftModal);
    el.giftModal.addEventListener("click", (e) => {
      if (e.target === el.giftModal) closeGiftModal();
    });

    // Đóng modal thư cuối
    el.closeLetterBtn.addEventListener("click", () => {
      el.letterModal.hidden = true;
    });
    el.letterModal.addEventListener("click", (e) => {
      if (e.target === el.letterModal) el.letterModal.hidden = true;
    });

    // Ngăn kéo tùy chỉnh
    el.customizeBtn.addEventListener("click", () => {
      populateCustomizeDrawer();
      el.customizeDrawer.hidden = false;
    });
    el.closeDrawerBtn.addEventListener("click", () => {
      el.customizeDrawer.hidden = true;
    });
    el.customizeDrawer.addEventListener("click", (e) => {
      if (e.target === el.customizeDrawer) el.customizeDrawer.hidden = true;
    });

    el.customizeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      collectFormIntoConfig();
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
      syncPersonalizationText();
      renderSeasonUI();
      updateCounters();
      el.shareFeedback.textContent = "Đã lưu thay đổi! Bạn có thể đóng bảng này hoặc sao chép link.";
    });

    el.copyShareLinkBtn.addEventListener("click", async () => {
      collectFormIntoConfig();
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
      syncPersonalizationText();

      const payload = encodeBase64Utf8(JSON.stringify(config));
      const shareUrl = `${window.location.origin}${window.location.pathname}#gift=${payload}`;

      try {
        await navigator.clipboard.writeText(shareUrl);
        el.shareFeedback.textContent =
          "Đã sao chép link cá nhân hóa! Gửi link này cho người yêu là thấy đúng tên & lời chúc riêng.";
      } catch {
        window.location.hash = `gift=${payload}`;
        el.shareFeedback.textContent =
          "Đã gắn dữ liệu vào thanh địa chỉ URL, bạn chỉ cần sao chép URL trên trình duyệt!";
      }
    });

    el.resetConfigBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_CONFIG_KEY);
      localStorage.removeItem(STORAGE_OPENED_KEY);
      if (window.location.hash.startsWith("#gift=")) {
        history.replaceState(null, "", window.location.pathname);
      }
      config = cloneDeep(window.GIFT_CONFIG);
      openedGifts = new Set();
      syncPersonalizationText();
      populateCustomizeDrawer();
      renderSeasonUI();
      updateCounters();
      el.shareFeedback.textContent = "Đã khôi phục toàn bộ lời chúc và tiến độ về mặc định.";
    });

    el.canvas.addEventListener("click", (e) => {
      if (isIntroOpen || scene3d.dragDist > 8) return;
      scene3d.spawnBurstAtScreen(e.clientX, e.clientY, currentSeason === "tet" && Math.random() < 0.35);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        el.giftModal.hidden = true;
        el.letterModal.hidden = true;
        el.customizeDrawer.hidden = true;
      }
    });
  }

  /* ==================== KHỞI CHẠY ==================== */
  syncPersonalizationText();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => scene3d.setRecipientName(config.recipientName));
  }
  initGiftBox3D();
  renderSeasonUI();
  updateCounters();
  setInterval(updateCounters, 1000);
  bindEvents();
})();
