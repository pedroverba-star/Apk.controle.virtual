// ==UserScript==
// @name Better xCloud - Controles Touch FPS & Mira por Deslize
// @namespace https://github.com/redphx/better-xcloud
// @updateURL https://gist.githubusercontent.com/bah99/c89d8dc838c6b4588eaa3d2bee913827/raw/better_xcloud_fps_overlay.user.js
// @downloadURL https://gist.githubusercontent.com/bah99/c89d8dc838c6b4588eaa3d2bee913827/raw/better_xcloud_fps_overlay.user.js
// @version 2.5.12-ptbr-light-brown-border
// @description Controles touch FPS para xCloud otimizados: contorno marrom claro, botões 100% transparentes, sem flash azul, sem trava de corrida tática no analógico e spin fluido na queda.
// @author @bah99, agy
// @match https://www.xbox.com/*/play*
// @match https://xbox.com/*/play*
// @run-at document-start
// @grant none
// ==/UserScript==

(function () {
    'use strict';

    const STORAGE_KEY = 'better_xcloud_fps_hud_v1';
    const DEFAULT_CONFIG = {
        sensitivityX: 1.45,
        sensitivityY: 1.05,
        acceleration: 1.15,
        dropSpinBoost: 1.85,
        invertY: false,
        autoSprint: false,
        tacSprintLock: false,
        hudOpacity: 0,
        aimSmoothing: 0.34,
        antiDeadzone: 0.14,
        buttonStyle: 'icons',
        overlayVisible: true,
        hapticFeedback: false,
        gyroEnabled: false,
        gyroSensitivity: 0.7,
        gyroMode: 'ads',
        gyroInvertX: false,
        gyroInvertY: false,
        buttons: {
            'RT': { xboxLabel: 'RT', actionLabel: 'ATIRAR', icon: 'fire', x: 82, y: 55, size: 68, shape: 'circle', btnIndex: 7 },
            'LT': { xboxLabel: 'LT', actionLabel: 'MIRAR', icon: 'aim', x: 82, y: 76, size: 65, shape: 'circle', btnIndex: 6 },
            'A': { xboxLabel: 'A', actionLabel: 'PULAR', icon: 'jump', x: 92, y: 45, size: 55, shape: 'circle', btnIndex: 0, color: '#107C10' },
            'B': { xboxLabel: 'B', actionLabel: 'AGACHAR', icon: 'crouch', x: 92, y: 65, size: 55, shape: 'circle', btnIndex: 1, color: '#E81123' },
            'X': { xboxLabel: 'X', actionLabel: 'RECARREGAR', icon: 'reload', x: 72, y: 72, size: 52, shape: 'circle', btnIndex: 2, color: '#0078D7' },
            'Y': { xboxLabel: 'Y', actionLabel: 'TROCAR', icon: 'swap', x: 74, y: 50, size: 52, shape: 'circle', btnIndex: 3, color: '#FFB900' },
            'RB': { xboxLabel: 'RB', actionLabel: 'LETAL', icon: 'grenade', x: 72, y: 32, size: 48, shape: 'circle', btnIndex: 5 },
            'LB': { xboxLabel: 'LB', actionLabel: 'TÁTICO', icon: 'tactical', x: 82, y: 32, size: 48, shape: 'circle', btnIndex: 4 },
            'R3': { xboxLabel: 'RS', actionLabel: 'CORPO A CORPO', icon: 'melee', x: 92, y: 28, size: 50, shape: 'circle', btnIndex: 11 },
            'FATALITY': { xboxLabel: 'FIN', actionLabel: 'FATALITY', icon: 'fatality', x: 86, y: 38, size: 52, shape: 'circle', btnIndex: 11, color: '#ff4757' },
            'L3': { xboxLabel: 'LS', actionLabel: 'CORRER', icon: 'sprint', x: 18, y: 38, size: 48, shape: 'circle', btnIndex: 10 },
            'MAP': { xboxLabel: 'MAPA', actionLabel: 'MAPA', icon: 'map', x: 41, y: 8, size: 42, shape: 'round-rect', btnIndex: 8 },
            'XBOX': { xboxLabel: 'XBOX', actionLabel: 'INÍCIO', icon: 'xbox', x: 50, y: 8, size: 44, shape: 'circle', btnIndex: 16, color: '#107C10' },
            'MENU': { xboxLabel: 'MENU', actionLabel: 'MENU', icon: 'menu', x: 59, y: 8, size: 42, shape: 'round-rect', btnIndex: 9 },
            'DPAD_UP': { xboxLabel: 'CIMA', actionLabel: 'D-CIMA', icon: 'dpad_up', x: 18, y: 56, size: 44, shape: 'round-rect', btnIndex: 12 },
            'DPAD_DOWN': { xboxLabel: 'BAIXO', actionLabel: 'D-BAIXO', icon: 'dpad_down', x: 18, y: 74, size: 44, shape: 'round-rect', btnIndex: 13 },
            'DPAD_LEFT': { xboxLabel: 'ESQ', actionLabel: 'D-ESQ', icon: 'dpad_left', x: 12, y: 65, size: 44, shape: 'round-rect', btnIndex: 14 },
            'DPAD_RIGHT': { xboxLabel: 'DIR', actionLabel: 'D-DIR', icon: 'dpad_right', x: 24, y: 65, size: 44, shape: 'round-rect', btnIndex: 15 }
        }
    };

    let config = loadConfig();

    function cloneDefaultButtons() {
        const copy = {};
        for (const id in DEFAULT_CONFIG.buttons) {
            copy[id] = Object.assign({}, DEFAULT_CONFIG.buttons[id]);
        }
        return copy;
    }

    function loadConfig() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                const merged = Object.assign({}, DEFAULT_CONFIG, parsed);
                if (typeof merged.hudOpacity !== 'number') merged.hudOpacity = 0;
                if (typeof merged.dropSpinBoost !== 'number') merged.dropSpinBoost = 1.85;
                if (typeof merged.tacSprintLock !== 'boolean') merged.tacSprintLock = false;
                const mergedButtons = {};
                const parsedBtns = parsed.buttons || {};
                for (const id in DEFAULT_CONFIG.buttons) {
                    const defBtn = DEFAULT_CONFIG.buttons[id];
                    const savedBtn = parsedBtns[id] ? Object.assign({}, parsedBtns[id]) : {};
                    if (defBtn.icon && defBtn.icon.startsWith('dpad_')) {
                        savedBtn.xboxLabel = defBtn.xboxLabel;
                        savedBtn.icon = defBtn.icon;
                    }
                    savedBtn.actionLabel = defBtn.actionLabel;
                    mergedButtons[id] = Object.assign({}, defBtn, savedBtn);
                }
                merged.buttons = mergedButtons;
                return merged;
            }
        } catch (e) {
            console.error('[FPS Overlay] Erro ao carregar configuração:', e);
        }
        const fallback = Object.assign({}, DEFAULT_CONFIG);
        fallback.buttons = cloneDefaultButtons();
        return fallback;
    }

    function saveConfig() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        } catch (e) {
            console.error('[FPS Overlay] Erro ao salvar configuração:', e);
        }
    }

    const virtualGamepad = {
        id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)',
        index: 0,
        connected: true,
        timestamp: performance.now(),
        mapping: 'standard',
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
    };

    const originalGetGamepads = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null;
    const cachedPads = [virtualGamepad, null, null, null];
    let lastPadPoll = 0;

    navigator.getGamepads = function () {
        const now = performance.now();
        virtualGamepad.timestamp = now;
        if (!originalGetGamepads) return cachedPads;
        if (now - lastPadPoll > 200) {
            lastPadPoll = now;
            const nativePads = originalGetGamepads();
            const p0 = nativePads && nativePads[0];
            cachedPads[0] = (p0 && p0.connected) ? p0 : virtualGamepad;
            cachedPads[1] = (nativePads && nativePads[1] && nativePads[1].connected) ? nativePads[1] : null;
            cachedPads[2] = (nativePads && nativePads[2]) || null;
            cachedPads[3] = (nativePads && nativePads[3]) || null;
        }
        return cachedPads;
    };

    function notifyGamepadConnected() {
        window.dispatchEvent(new Event('gamepadconnected'));
    }

    const MIN_TAP_PULSE_MS = 80;
    const buttonPressTimes = new Map();
    const buttonReleaseTimers = new Map();
    const activeBtnTouches = new Map();
    const dragEditTouches = new Map();
    let lastVibrateAt = 0;
    let l3TouchCount = 0;

    let tacSprintLocked = false;
    let tacSprintPulseUntil = 0;
    let leftJoyArmingSprint = false;
    let leftJoyReleaseCancelPending = false;

    function unlockTacSprint() {
        tacSprintLocked = false;
        tacSprintPulseUntil = 0;
        leftJoyArmingSprint = false;
        leftJoyReleaseCancelPending = false;
        const l3Btn = btnElementsMap.get('L3');
        if (l3Btn) l3Btn.classList.remove('sprint-locked');
    }

    function syncSprintLockVisual() {
        const l3Btn = btnElementsMap.get('L3');
        if (l3Btn) l3Btn.classList.toggle('sprint-locked', tacSprintLocked);
    }

    function pressButton(btnIndex, btnElement) {
        const timer = buttonReleaseTimers.get(btnIndex);
        if (timer) {
            clearTimeout(timer);
            buttonReleaseTimers.delete(btnIndex);
        }
        if (btnElement) btnElement.classList.add('active');
        const now = performance.now();
        if (config.hapticFeedback && navigator.vibrate && now - lastVibrateAt > 75) {
            lastVibrateAt = now;
            try { navigator.vibrate(12); } catch (e) {}
        }
        buttonPressTimes.set(btnIndex, now);
        const b = virtualGamepad.buttons[btnIndex];
        b.pressed = true;
        b.touched = true;
        b.value = 1;
        virtualGamepad.timestamp = now;
    }

    function releaseButton(btnIndex, btnElement) {
        const pressTime = buttonPressTimes.get(btnIndex) || 0;
        const elapsed = performance.now() - pressTime;
        const applyRelease = () => {
            if (btnElement && btnElement.isConnected) btnElement.classList.remove('active');
            const b = virtualGamepad.buttons[btnIndex];
            b.pressed = false;
            b.touched = false;
            b.value = 0;
            virtualGamepad.timestamp = performance.now();
        };
        if (elapsed < MIN_TAP_PULSE_MS) {
            const timer = setTimeout(() => {
                applyRelease();
                buttonReleaseTimers.delete(btnIndex);
            }, MIN_TAP_PULSE_MS - elapsed);
            buttonReleaseTimers.set(btnIndex, timer);
        } else {
            applyRelease();
        }
    }

    let gyroTargetX = 0;
    let gyroTargetY = 0;
    let gyroSmoothX = 0;
    let gyroSmoothY = 0;
    let isGyroListening = false;
    let lastGyroSampleAt = 0;
    let cachedScreenAngle = 90;
    const GYRO_HOLD_MS = 120;

    function updateCachedScreenAngle() {
        cachedScreenAngle = (screen.orientation && typeof screen.orientation.angle === 'number')
            ? screen.orientation.angle
            : (typeof window.orientation === 'number' ? window.orientation : 90);
    }

    function resetGyroState() {
        gyroTargetX = 0;
        gyroTargetY = 0;
        gyroSmoothX = 0;
        gyroSmoothY = 0;
        lastGyroSampleAt = 0;
    }

    function handleDeviceMotion(e) {
        if (!config.gyroEnabled || !config.overlayVisible) {
            resetGyroState();
            return;
        }
        const ltPressed = Boolean(virtualGamepad.buttons[6] && virtualGamepad.buttons[6].pressed);
        if (config.gyroMode === 'ads' && !ltPressed) {
            gyroTargetX = 0;
            gyroTargetY = 0;
            return;
        }

        const rr = e.rotationRate;
        if (!rr) return;

        const now = performance.now();
        lastGyroSampleAt = now;

        const alpha = rr.alpha || 0;
        const beta = rr.beta || 0;
        let rawX = cachedScreenAngle === 270 ? alpha : -alpha;
        let rawY = cachedScreenAngle === 270 ? -beta : beta;

        if (config.gyroInvertX) rawX = -rawX;
        if (config.gyroInvertY) rawY = -rawY;

        const deadzone = 1.4;
        if (Math.abs(rawX) < deadzone) rawX = 0;
        if (Math.abs(rawY) < deadzone) rawY = 0;

        rawX = Math.max(-220, Math.min(220, rawX));
        rawY = Math.max(-220, Math.min(220, rawY));

        const factor = (config.gyroSensitivity || 0.7) / 85;
        gyroTargetX = Math.max(-1, Math.min(1, rawX * factor));
        gyroTargetY = Math.max(-1, Math.min(1, rawY * factor));

        if (Math.abs(gyroTargetX) > 0.015 || Math.abs(gyroTargetY) > 0.015) {
            ensureInputLoop();
        }
    }

    function updateGyroListener() {
        updateCachedScreenAngle();
        if (config.gyroEnabled && !isGyroListening) {
            try {
                if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
                    DeviceMotionEvent.requestPermission().then(state => {
                        if (state === 'granted') {
                            window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
                            isGyroListening = true;
                        }
                    }).catch(() => {});
                } else {
                    window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
                    isGyroListening = true;
                }
            } catch (err) {
                console.warn('[FPS Overlay] Erro ao iniciar giroscópio:', err);
            }
        } else if (!config.gyroEnabled && isGyroListening) {
            window.removeEventListener('devicemotion', handleDeviceMotion);
            isGyroListening = false;
            resetGyroState();
        }
    }

    let isEditMode = false;
    let selectedEditBtn = null;
    let viewportW = window.innerWidth || 1;
    let viewportH = window.innerHeight || 1;
    let halfViewportW = viewportW * 0.45;
    let isInsidePanelScroll = false;
    let panelDragTouchId = null;

    function updateViewportMetrics() {
        viewportW = window.innerWidth || 1;
        viewportH = window.innerHeight || 1;
        halfViewportW = viewportW * 0.45;
        updateCachedScreenAngle();
    }

    window.addEventListener('resize', updateViewportMetrics, { passive: true });
    window.addEventListener('orientationchange', updateViewportMetrics, { passive: true });

    let leftJoyTouchId = null;
    let leftJoyOriginX = 0;
    let leftJoyOriginY = 0;
    let leftJoyCurrentX = 0;
    let leftJoyCurrentY = 0;
    const JOYSTICK_MAX_RADIUS = 55;

    let aimTouchId = null;
    let lastAimX = 0;
    let lastAimY = 0;
    let accumulatedDeltaX = 0;
    let accumulatedDeltaY = 0;
    let currentFilteredRX = 0;
    let currentFilteredRY = 0;
    let loopRunning = false;

    function clampAxis(v) {
        return v < -1 ? -1 : (v > 1 ? 1 : v);
    }

    function applyAntiDeadzone(x, y, hasInput) {
        const adz = config.antiDeadzone || 0;
        const m = Math.hypot(x, y);
        if (adz <= 0 || m < 0.005 || (!hasInput && m < 0.06)) {
            return [clampAxis(x), clampAxis(y)];
        }
        const scaled = adz + m * (1 - adz);
        const inv = scaled / m;
        return [clampAxis(x * inv), clampAxis(y * inv)];
    }

    function getButtonBg(opacity) {
        if (typeof opacity !== 'number' || opacity <= 0.01) return 'transparent';
        return `rgba(30, 35, 45, ${opacity})`;
    }

    function inputLoop() {
        const now = performance.now();

        if (!config.overlayVisible) {
            unlockTacSprint();
            virtualGamepad.axes[0] = 0;
            virtualGamepad.axes[1] = 0;
            virtualGamepad.axes[2] = 0;
            virtualGamepad.axes[3] = 0;
            currentFilteredRX = 0;
            currentFilteredRY = 0;
            resetGyroState();
            loopRunning = false;
            return;
        }

        const manualL3 = l3TouchCount > 0;
        const pulseActive = now < tacSprintPulseUntil;

        if (leftJoyTouchId !== null) {
            const dx = leftJoyCurrentX - leftJoyOriginX;
            const dy = leftJoyCurrentY - leftJoyOriginY;
            const dist = Math.hypot(dx, dy);
            const deadzone = 8;
            if (dist > deadzone) {
                const angle = Math.atan2(dy, dx);
                const normDist = Math.min(1, (dist - deadzone) / (JOYSTICK_MAX_RADIUS - deadzone));
                const ax = Math.cos(angle) * normDist;
                const ay = Math.sin(angle) * normDist;
                virtualGamepad.axes[0] = ax;
                virtualGamepad.axes[1] = ay;

                if (config.autoSprint && normDist > 0.85 && dy < -25) {
                    virtualGamepad.buttons[10].pressed = true;
                    virtualGamepad.buttons[10].value = 1;
                } else if (!manualL3 && !pulseActive) {
                    virtualGamepad.buttons[10].pressed = false;
                    virtualGamepad.buttons[10].value = 0;
                }
            } else {
                virtualGamepad.axes[0] = 0;
                virtualGamepad.axes[1] = 0;
                if (!manualL3 && !pulseActive) {
                    virtualGamepad.buttons[10].pressed = false;
                    virtualGamepad.buttons[10].value = 0;
                }
            }
        } else {
            virtualGamepad.axes[0] = 0;
            virtualGamepad.axes[1] = 0;
            if (!manualL3 && !pulseActive) {
                virtualGamepad.buttons[10].pressed = false;
                virtualGamepad.buttons[10].value = 0;
            }
        }

        if (!pulseActive && !manualL3) {
            virtualGamepad.buttons[10].pressed = false;
            virtualGamepad.buttons[10].value = 0;
        }

        const ltPressed = Boolean(virtualGamepad.buttons[6] && virtualGamepad.buttons[6].pressed);
        const gyroAllowed = config.gyroEnabled && (config.gyroMode !== 'ads' || ltPressed);
        const gyroFresh = gyroAllowed && (now - lastGyroSampleAt <= GYRO_HOLD_MS);

        if (!gyroFresh) {
            gyroTargetX *= 0.65;
            gyroTargetY *= 0.65;
            if (Math.abs(gyroTargetX) < 0.01) gyroTargetX = 0;
            if (Math.abs(gyroTargetY) < 0.01) gyroTargetY = 0;
        }

        const gyroAlpha = gyroFresh ? 0.35 : 0.25;
        gyroSmoothX += (gyroTargetX - gyroSmoothX) * gyroAlpha;
        gyroSmoothY += (gyroTargetY - gyroSmoothY) * gyroAlpha;
        if (Math.abs(gyroSmoothX) < 0.008) gyroSmoothX = 0;
        if (Math.abs(gyroSmoothY) < 0.008) gyroSmoothY = 0;

        if (aimTouchId !== null) {
            const dx = accumulatedDeltaX;
            const dy = accumulatedDeltaY;
            const mag = Math.hypot(dx, dy);

            let dropBoost = 1;
            if (mag > 12) {
                const extra = Math.min(1, (mag - 12) / 48);
                dropBoost = 1 + ((config.dropSpinBoost || 1.85) - 1) * extra;
            }

            let targetRX = dx * (config.sensitivityX / 13) * dropBoost;
            let targetRY = dy * (config.sensitivityY / 15) * (1 + (dropBoost - 1) * 0.45);
            if (config.invertY) targetRY = -targetRY;

            if (config.acceleration > 1) {
                const speed = Math.hypot(targetRX, targetRY);
                const boost = Math.pow(speed < 4.5 ? speed : 4.5, config.acceleration - 1);
                const mult = 1 + boost * 0.5;
                targetRX *= mult;
                targetRY *= mult;
            }

            targetRX += gyroSmoothX;
            targetRY += gyroSmoothY;

            const effectiveSmoothing = mag > 18 ? Math.min(config.aimSmoothing, 0.12) : config.aimSmoothing;
            const alpha = 1 - effectiveSmoothing;
            currentFilteredRX += (targetRX - currentFilteredRX) * alpha;
            currentFilteredRY += (targetRY - currentFilteredRY) * alpha;

            const hasInput = dx !== 0 || dy !== 0 || Math.abs(gyroSmoothX) > 0.01 || Math.abs(gyroSmoothY) > 0.01;
            const outR = applyAntiDeadzone(currentFilteredRX, currentFilteredRY, hasInput);
            virtualGamepad.axes[2] = outR[0];
            virtualGamepad.axes[3] = outR[1];

            accumulatedDeltaX = 0;
            accumulatedDeltaY = 0;
        } else if (gyroAllowed && (Math.abs(gyroSmoothX) > 0.008 || Math.abs(gyroSmoothY) > 0.008)) {
            currentFilteredRX = gyroSmoothX;
            currentFilteredRY = gyroSmoothY;
            const outG = applyAntiDeadzone(currentFilteredRX, currentFilteredRY, true);
            virtualGamepad.axes[2] = outG[0];
            virtualGamepad.axes[3] = outG[1];
        } else {
            currentFilteredRX *= 0.15;
            currentFilteredRY *= 0.15;
            if (Math.abs(currentFilteredRX) < 0.015) currentFilteredRX = 0;
            if (Math.abs(currentFilteredRY) < 0.015) currentFilteredRY = 0;
            virtualGamepad.axes[2] = currentFilteredRX;
            virtualGamepad.axes[3] = currentFilteredRY;
        }

        const stillActive = leftJoyTouchId !== null || aimTouchId !== null || activeBtnTouches.size > 0 ||
            now < tacSprintPulseUntil ||
            Math.abs(virtualGamepad.axes[2]) > 0.01 || Math.abs(virtualGamepad.axes[3]) > 0.01 ||
            (gyroAllowed && (Math.abs(gyroSmoothX) > 0.01 || Math.abs(gyroSmoothY) > 0.01));

        if (stillActive) {
            requestAnimationFrame(inputLoop);
        } else {
            loopRunning = false;
        }
    }

    function ensureInputLoop() {
        if (!loopRunning && config.overlayVisible) {
            loopRunning = true;
            requestAnimationFrame(inputLoop);
        }
    }

    const ICONS = {
        fire: `<svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 0 3.5 3.5 3.5 7v8.5H8.5V9c0-3.5 1.5-7 3.5-7z" fill="currentColor" fill-opacity="0.3"/><line x1="8.5" y1="12" x2="15.5" y2="12"/><line x1="8.5" y1="17.5" x2="15.5" y2="17.5"/><rect x="8" y="19" width="8" height="2.5" rx="0.5" fill="currentColor"/></svg>`,
        aim: `<svg viewBox="0 0 24 24" width="64%" height="64%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><line x1="12" y1="1.5" x2="12" y2="6.5"/><line x1="12" y1="17.5" x2="12" y2="22.5"/><line x1="1.5" y1="12" x2="6.5" y2="12"/><line x1="17.5" y1="12" x2="22.5" y2="12"/></svg>`,
        jump: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2" fill="currentColor"/><path d="M12 6.5l-1 5 4 3 2-3"/><path d="M11 11.5l-4 3-2 4"/><line x1="6" y1="21" x2="18" y2="21" stroke-dasharray="2 2"/></svg>`,
        crouch: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="7.5" r="2" fill="currentColor"/><path d="M11 9.5l-2 4.5 5 1 2 4.5"/><line x1="5" y1="21" x2="19" y2="21"/></svg>`,
        reload: `<svg viewBox="0 0 24 24" width="64%" height="64%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1L20.5 8"/><path d="M20.5 3.5v4.5h-4.5"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17h12l-4-4"/><path d="M20 7H8l4 4"/></svg>`,
        grenade: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="8" width="10" height="13" rx="5"/><line x1="12" y1="2" x2="12" y2="8"/></svg>`,
        tactical: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        melee: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 2l-8 8"/><path d="M11 10l-6 6a2 2 0 0 0 0 3l1 1a2 2 0 0 0 3 0l6-6"/></svg>`,
        fatality: `<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 2l-8 8"/><circle cx="18" cy="6" r="2"/></svg>`,
        sprint: `<svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="2"/><path d="M7 21l3-4 2-2-1-3 4-2v-4"/></svg>`,
        map: `<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/></svg>`,
        xbox: `<svg viewBox="0 0 24 24" width="65%" height="65%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M6.5 6.5C8.5 9 10 13 12 17c2-4 3.5-8 5.5-10.5"/></svg>`,
        menu: `<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
        dpad_up: `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor"><path d="M12 4l-8 9h5v7h6v-7h5z"/></svg>`,
        dpad_down: `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor"><path d="M12 20l8-9h-5v-7h-6v7h-5z"/></svg>`,
        dpad_left: `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor"><path d="M4 12l9-8v5h7v6h-7v5z"/></svg>`,
        dpad_right: `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor"><path d="M20 12l-9 8v-5h-7v-6h7v-5z"/></svg>`
    };

    const btnElementsMap = new Map();

    function createUI() {
        if (document.getElementById('fps-touch-root')) return;
        const root = document.createElement('div');
        root.id = 'fps-touch-root';
        root.innerHTML = `
        <style>
            #fps-touch-root, #fps-touch-root * { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent !important; outline: none !important; }
            #fps-touch-root { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 999999; contain: strict; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            .touch-interactive { pointer-events: auto; }
            #fps-buttons-layer { position: absolute; inset: 0; pointer-events: none; }
            .fps-btn { position: absolute; display: flex; align-items: center; justify-content: center; background: transparent !important; background-color: transparent !important; box-shadow: none !important; color: #ffffff; border: 1.5px solid #c49a6c; font-weight: 800; letter-spacing: 0.5px; transform: translate3d(-50%, -50%, 0); will-change: transform; touch-action: none; }
            .fps-btn * { pointer-events: none; background: transparent !important; }
            .fps-btn:hover, .fps-btn:focus, .fps-btn:focus-visible { background: transparent !important; background-color: transparent !important; box-shadow: none !important; }
            .fps-btn.active { background: transparent !important; background-color: transparent !important; box-shadow: none !important; transform: translate3d(-50%, -50%, 0) scale(0.96); border-color: #e3c39d; }
            .fps-btn.sprint-locked { border-color: #e3c39d !important; border-style: dashed; }
            .fps-btn.edit-selected { border-color: #ff3366 !important; }
            .shape-circle { border-radius: 50%; }
            .shape-round-rect { border-radius: 12px; }
            #left-joy-base { position: absolute; width: 120px; height: 120px; border-radius: 50%; background: transparent !important; border: 1.5px solid rgba(255, 255, 255, 0.25); transform: translate3d(-50%, -50%, 0); display: none; pointer-events: none; will-change: transform; }
            #left-joy-stick { position: absolute; width: 50px; height: 50px; border-radius: 50%; background: transparent !important; border: 2px solid rgba(255, 255, 255, 0.8); transform: translate3d(-50%, -50%, 0); top: 50%; left: 50%; will-change: transform; }
            #aim-zone-indicator { position: absolute; right: 0; top: 0; width: 55vw; height: 100vh; pointer-events: none; }
            #fps-top-bar { position: absolute; top: 10px; left: 15px; display: flex; flex-wrap: nowrap; align-items: center; gap: 8px; pointer-events: auto; z-index: 1000002; }
            .fps-bar-btn { flex: 0 0 auto; white-space: nowrap; padding: 8px 14px; background: rgba(20, 24, 32, 0.9); color: #fff; border: 1px solid rgba(255,255,255,0.3); border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer; }
            .fps-bar-btn:active, .fps-bar-btn:focus { box-shadow: none !important; }
            .fps-bar-btn.edit-active { background: rgba(255, 51, 102, 0.88); border-color: #ff99b3; }
            #fps-edit-panel { position: absolute; top: 50px; left: 15px; background: rgba(15, 18, 24, 0.97); border: 1px solid rgba(255,255,255,0.25); border-radius: 14px; padding: 14px; width: 295px; max-height: 75vh; color: white; display: none; z-index: 1000003; touch-action: none; }
            #fps-panel-header { display: flex; justify-content: space-between; align-items: center; cursor: move; touch-action: none; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.15); margin-bottom: 10px; }
            #fps-panel-title { font-size: 14px; font-weight: 700; color: #e2e8f0; }
            .panel-tool-btn { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: #fff; border-radius: 6px; font-weight: bold; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
            #fps-panel-body { max-height: 62vh; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; padding-right: 4px; }
            .edit-section { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: #8899a6; margin: 10px 0 6px 0; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 3px; }
            .edit-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 13px; }
            .edit-row input[type="range"] { width: 120px; }
            .edit-row select { background: #252b36; color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; padding: 4px 8px; font-size: 12px; }
            .btn-style-group { display: flex; gap: 6px; }
            .btn-style-opt { padding: 5px 9px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; color: #ccc; font-size: 12px; font-weight: 600; cursor: pointer; }
            .btn-style-opt.selected { background: #ffffff; color: #000; border-color: #ffffff; }
            .edit-btn-row { display: flex; gap: 8px; margin-top: 14px; }
            .edit-btn-row button { flex: 1; padding: 8px; border: none; border-radius: 6px; font-weight: bold; font-size: 12px; cursor: pointer; }
            .size-stepper { display: flex; align-items: center; gap: 6px; }
            .size-stepper button { width: 26px; height: 26px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: #fff; border-radius: 4px; font-weight: bold; cursor: pointer; }
        </style>
        <div id="left-joy-base"><div id="left-joy-stick"></div></div>
        <div id="aim-zone-indicator"></div>
        <div id="fps-buttons-layer"></div>
        <div id="fps-top-bar">
            <button id="fps-pencil-btn" class="fps-bar-btn" title="Editar HUD">✏️</button>
            <button id="fps-toggle-btn" class="fps-bar-btn" style="display:none;">Configurar HUD</button>
            <button id="fps-panel-btn" class="fps-bar-btn" style="display:none;">Painel: Mostrar</button>
            <button id="fps-vis-btn" class="fps-bar-btn" style="display:none;">HUD: LIGADO</button>
        </div>
        <div id="fps-edit-panel" class="touch-interactive">
            <div id="fps-panel-header">
                <span id="fps-panel-title">Configurar HUD (Arraste)</span>
                <div style="display:flex; gap:6px; align-items:center;">
                    <button id="fps-panel-min-btn" class="panel-tool-btn" title="Minimizar / Expandir">&minus;</button>
                    <button id="close-panel-x" class="panel-tool-btn" title="Fechar Painel">&times;</button>
                </div>
            </div>
            <div id="fps-panel-body">
                <div class="edit-section">Visual dos Botões</div>
                <div class="edit-row">
                    <span>Estilo:</span>
                    <div class="btn-style-group">
                        <button id="style-icons" class="btn-style-opt ${config.buttonStyle === 'icons' ? 'selected' : ''}">Ícones</button>
                        <button id="style-xbox" class="btn-style-opt ${config.buttonStyle === 'xbox' ? 'selected' : ''}">Xbox</button>
                    </div>
                </div>
                <div class="edit-section">Mira e Câmera</div>
                <div class="edit-row"><span>Sensibilidade X:</span><input type="range" id="sens-x" min="0.5" max="5.0" step="0.1" value="${config.sensitivityX}"></div>
                <div class="edit-row"><span>Sensibilidade Y:</span><input type="range" id="sens-y" min="0.5" max="5.0" step="0.1" value="${config.sensitivityY}"></div>
                <div class="edit-row"><span>Aceleração da Mira:</span><input type="range" id="sens-acc" min="1.0" max="2.5" step="0.05" value="${config.acceleration}"></div>
                <div class="edit-row"><span>Turbo Spin (Queda):</span><input type="range" id="drop-spin-boost" min="1.0" max="3.5" step="0.05" value="${config.dropSpinBoost}"></div>
                <div class="edit-row"><span>Suavização da Mira:</span><input type="range" id="aim-smoothing" min="0.0" max="0.8" step="0.05" value="${config.aimSmoothing}"></div>
                <div class="edit-row"><span>Anti-Zona Morta (micro mira):</span><input type="range" id="anti-deadzone" min="0.0" max="0.35" step="0.01" value="${config.antiDeadzone}"></div>
                <div class="edit-row"><span>Inverter Câmera Vertical:</span><input type="checkbox" id="invert-y" ${config.invertY ? 'checked' : ''}></div>
                <div class="edit-row"><span>Corrida Automática:</span><input type="checkbox" id="auto-sprint" ${config.autoSprint ? 'checked' : ''}></div>
                <div class="edit-row"><span>Travar Corrida Tática:</span><input type="checkbox" id="tac-sprint-lock" ${config.tacSprintLock ? 'checked' : ''}></div>
                <div class="edit-row"><span>Transparência do HUD:</span><input type="range" id="hud-opacity" min="0" max="1.0" step="0.05" value="${config.hudOpacity}"></div>
                <div class="edit-row"><span>Vibração ao Tocar:</span><input type="checkbox" id="haptic-toggle" ${config.hapticFeedback ? 'checked' : ''}></div>
                <div class="edit-section">Giroscópio (Mira por Movimento)</div>
                <div class="edit-row"><span>Ativar Giroscópio:</span><input type="checkbox" id="gyro-toggle" ${config.gyroEnabled ? 'checked' : ''}></div>
                <div class="edit-row">
                    <span>Modo do Giroscópio:</span>
                    <select id="gyro-mode">
                        <option value="ads" ${config.gyroMode === 'ads' ? 'selected' : ''}>Ao Mirar (LT)</option>
                        <option value="always" ${config.gyroMode === 'always' ? 'selected' : ''}>Sempre Ligado</option>
                    </select>
                </div>
                <div class="edit-row"><span>Sensibilidade Giro:</span><input type="range" id="gyro-sens" min="0.5" max="3.0" step="0.1" value="${config.gyroSensitivity}"></div>
                <div class="edit-row"><span>Inverter Giro X:</span><input type="checkbox" id="gyro-inv-x" ${config.gyroInvertX ? 'checked' : ''}></div>
                <div class="edit-row"><span>Inverter Giro Y:</span><input type="checkbox" id="gyro-inv-y" ${config.gyroInvertY ? 'checked' : ''}></div>
                <div id="selected-btn-ctrls" style="margin-top:10px; border-top:1px solid rgba(255,255,255,0.15); padding-top:10px; display:none;">
                    <div class="edit-section" id="selected-btn-title">Botão Selecionado</div>
                    <div class="edit-row">
                        <span>Tamanho (até 300%):</span>
                        <div class="size-stepper">
                            <button id="btn-dec-size">-</button>
                            <input type="range" id="btn-size-slider" min="35" max="285" step="5">
                            <button id="btn-inc-size">+</button>
                        </div>
                    </div>
                </div>
                <div class="edit-btn-row">
                    <button id="save-hud-btn" style="background:#e2e8f0; color:#000;">Salvar Layout</button>
                    <button id="reset-hud-btn" style="background:#ff4757; color:#fff;">Resetar</button>
                </div>
            </div>
        </div>
        `;
        document.body.appendChild(root);
        const aimIndicator = document.getElementById('aim-zone-indicator');
        const visBtn = document.getElementById('fps-vis-btn');
        if (aimIndicator) aimIndicator.style.display = config.overlayVisible ? 'block' : 'none';
        if (visBtn) {
            visBtn.textContent = config.overlayVisible ? 'HUD: LIGADO' : 'HUD: DESLIGADO';
            visBtn.style.color = config.overlayVisible ? '#ffffff' : '#ff5555';
        }
        renderButtons();
        setupTouchHandlers();
        setupEditorHandlers();
        updateGyroListener();
        notifyGamepadConnected();
    }

    function renderButtons() {
        const layer = document.getElementById('fps-buttons-layer');
        if (!layer) return;
        buttonReleaseTimers.forEach(t => clearTimeout(t));
        buttonReleaseTimers.clear();
        layer.textContent = '';
        btnElementsMap.clear();
        layer.style.display = config.overlayVisible ? 'block' : 'none';
        const frag = document.createDocumentFragment();
        const bg = getButtonBg(config.hudOpacity);
        for (const id in config.buttons) {
            const btnData = config.buttons[id];
            const btn = document.createElement('div');
            btn.className = `fps-btn shape-${btnData.shape} touch-interactive`;
            btn.dataset.btnId = id;
            btn.dataset.btnIndex = btnData.btnIndex;
            btn.style.left = `${btnData.x}vw`;
            btn.style.top = `${btnData.y}vh`;
            btn.style.width = `${btnData.size}px`;
            btn.style.height = `${btnData.size}px`;
            btn.style.backgroundColor = bg;
            updateButtonVisual(btn, btnData);
            btnElementsMap.set(id, btn);
            frag.appendChild(btn);
        }
        layer.appendChild(frag);
        syncSprintLockVisual();
    }

    function updateButtonVisual(btn, btnData) {
        if (btnData.icon && btnData.icon.startsWith('dpad_')) {
            btn.innerHTML = ICONS[btnData.icon];
            btn.style.fontSize = '';
            btn.style.color = '#ffffff';
            return;
        }
        if (config.buttonStyle === 'icons' && ICONS[btnData.icon]) {
            btn.innerHTML = ICONS[btnData.icon];
            btn.style.fontSize = '';
            btn.style.color = btnData.color || '#ffffff';
        } else {
            btn.innerHTML = `<span>${btnData.xboxLabel}</span>`;
            btn.style.fontSize = `${Math.round(btnData.size * (btnData.xboxLabel.length > 2 ? 0.22 : 0.28))}px`;
            btn.style.color = btnData.color || '#ffffff';
        }
    }

    function refreshAllButtons() {
        const bg = getButtonBg(config.hudOpacity);
        for (const id in config.buttons) {
            const btn = btnElementsMap.get(id);
            if (btn) {
                btn.style.backgroundColor = bg;
                updateButtonVisual(btn, config.buttons[id]);
            }
        }
        syncSprintLockVisual();
    }

    function setupTouchHandlers() {
        const joyBase = document.getElementById('left-joy-base');
        const joyStick = document.getElementById('left-joy-stick');
        const panelBody = document.getElementById('fps-panel-body');

        panelBody.addEventListener('touchstart', () => { isInsidePanelScroll = true; }, { passive: true });
        panelBody.addEventListener('touchend', () => { isInsidePanelScroll = false; }, { passive: true });
        panelBody.addEventListener('touchcancel', () => { isInsidePanelScroll = false; }, { passive: true });

        window.addEventListener('touchstart', (e) => {
            const changed = e.changedTouches;
            for (let i = 0; i < changed.length; i++) {
                const touch = changed[i];
                const rawTarget = touch.target instanceof Element ? touch.target : null;
                const btnTarget = rawTarget ? rawTarget.closest('.fps-btn') : null;

                if (isEditMode) {
                    if (btnTarget) {
                        e.preventDefault();
                        const btnId = btnTarget.dataset.btnId;
                        selectButtonForEdit(btnTarget);
                        dragEditTouches.set(touch.identifier, {
                            btnElement: btnTarget,
                            btnData: config.buttons[btnId]
                        });
                    }
                    continue;
                }

                if (btnTarget && config.overlayVisible) {
                    e.preventDefault();
                    const btnIndex = parseInt(btnTarget.dataset.btnIndex, 10);
                    if (btnIndex === 10) {
                        if (tacSprintLocked) {
                            unlockTacSprint();
                            releaseButton(10, btnTarget);
                            continue;
                        }
                        l3TouchCount++;
                    }
                    activeBtnTouches.set(touch.identifier, { btnIndex, btnElement: btnTarget });
                    pressButton(btnIndex, btnTarget);
                    ensureInputLoop();
                    continue;
                }

                if (rawTarget && rawTarget.closest('#fps-edit-panel, #fps-top-bar, a, button, input, select, [role="button"]')) {
                    continue;
                }
                if (!config.overlayVisible || touch.clientY < 65) continue;

                if (touch.clientX < halfViewportW && leftJoyTouchId === null) {
                    leftJoyTouchId = touch.identifier;
                    leftJoyOriginX = leftJoyCurrentX = touch.clientX;
                    leftJoyOriginY = leftJoyCurrentY = touch.clientY;
                    leftJoyArmingSprint = false;
                    leftJoyReleaseCancelPending = tacSprintLocked;
                    joyBase.style.transform = `translate3d(${leftJoyOriginX}px, ${leftJoyOriginY}px, 0) translate(-50%, -50%)`;
                    joyBase.style.display = 'block';
                    joyStick.style.transform = 'translate3d(-50%, -50%, 0)';
                    ensureInputLoop();
                    continue;
                }

                if (touch.clientX >= halfViewportW && aimTouchId === null) {
                    aimTouchId = touch.identifier;
                    lastAimX = touch.clientX;
                    lastAimY = touch.clientY;
                    ensureInputLoop();
                }
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (isInsidePanelScroll) return;

            if (panelDragTouchId === null) {
                let isOverlayTouch = false;
                const activeTouches = e.touches;
                for (let i = 0; i < activeTouches.length; i++) {
                    const id = activeTouches[i].identifier;
                    if (id === leftJoyTouchId || id === aimTouchId || activeBtnTouches.has(id) || dragEditTouches.has(id)) {
                        isOverlayTouch = true;
                        break;
                    }
                }
                if (isOverlayTouch) e.preventDefault();
            }

            const changed = e.changedTouches;
            for (let i = 0; i < changed.length; i++) {
                const touch = changed[i];
                const id = touch.identifier;

                if (isEditMode) {
                    const dragItem = dragEditTouches.get(id);
                    if (dragItem) {
                        const xVw = Math.max(3, Math.min(97, (touch.clientX / viewportW) * 100));
                        const yVh = Math.max(4, Math.min(96, (touch.clientY / viewportH) * 100));
                        const rx = Math.round(xVw * 10) / 10;
                        const ry = Math.round(yVh * 10) / 10;
                        dragItem.btnElement.style.left = `${rx}vw`;
                        dragItem.btnElement.style.top = `${ry}vh`;
                        dragItem.btnData.x = rx;
                        dragItem.btnData.y = ry;
                    }
                    continue;
                }

                if (id === leftJoyTouchId) {
                    const dx = touch.clientX - leftJoyOriginX;
                    const dy = touch.clientY - leftJoyOriginY;
                    const dist = Math.hypot(dx, dy);
                    const clampedDist = dist < JOYSTICK_MAX_RADIUS ? dist : JOYSTICK_MAX_RADIUS;
                    const inv = dist > 0 ? clampedDist / dist : 0;
                    const ox = dx * inv;
                    const oy = dy * inv;
                    leftJoyCurrentX = leftJoyOriginX + ox;
                    leftJoyCurrentY = leftJoyOriginY + oy;
                    if (dist > 14) leftJoyReleaseCancelPending = false;
                    joyStick.style.transform = `translate3d(${ox - 25}px, ${oy - 25}px, 0)`;
                }

                if (id === aimTouchId) {
                    accumulatedDeltaX += touch.clientX - lastAimX;
                    accumulatedDeltaY += touch.clientY - lastAimY;
                    lastAimX = touch.clientX;
                    lastAimY = touch.clientY;
                    ensureInputLoop();
                }
            }
        }, { passive: false });

        const endTouch = (e) => {
            const changed = e.changedTouches;
            for (let i = 0; i < changed.length; i++) {
                const id = changed[i].identifier;
                dragEditTouches.delete(id);
                const btnTouch = activeBtnTouches.get(id);
                if (btnTouch) {
                    activeBtnTouches.delete(id);
                    if (btnTouch.btnIndex === 10 && l3TouchCount > 0) l3TouchCount--;
                    releaseButton(btnTouch.btnIndex, btnTouch.btnElement);
                }
                if (id === leftJoyTouchId) {
                    leftJoyTouchId = null;
                    joyBase.style.display = 'none';
                    if (tacSprintLocked && leftJoyReleaseCancelPending) {
                        unlockTacSprint();
                        virtualGamepad.axes[0] = 0;
                        virtualGamepad.axes[1] = 0;
                    } else if (!tacSprintLocked) {
                        virtualGamepad.axes[0] = 0;
                        virtualGamepad.axes[1] = 0;
                    }
                    leftJoyArmingSprint = false;
                    leftJoyReleaseCancelPending = false;
                }
                if (id === aimTouchId) {
                    aimTouchId = null;
                    accumulatedDeltaX = 0;
                    accumulatedDeltaY = 0;
                }
            }
        };
        window.addEventListener('touchend', endTouch, { passive: false });
        window.addEventListener('touchcancel', endTouch, { passive: false });
    }

    function setupEditorHandlers() {
        const pencilBtn = document.getElementById('fps-pencil-btn');
        const toggleBtn = document.getElementById('fps-toggle-btn');
        const panelBtn = document.getElementById('fps-panel-btn');
        const visBtn = document.getElementById('fps-vis-btn');
        const buttonsLayer = document.getElementById('fps-buttons-layer');
        const aimIndicator = document.getElementById('aim-zone-indicator');
        const editPanel = document.getElementById('fps-edit-panel');
        const panelHeader = document.getElementById('fps-panel-header');
        const panelBody = document.getElementById('fps-panel-body');
        const minBtn = document.getElementById('fps-panel-min-btn');
        const closeX = document.getElementById('close-panel-x');
        const saveBtn = document.getElementById('save-hud-btn');
        const resetBtn = document.getElementById('reset-hud-btn');
        const styleIconsBtn = document.getElementById('style-icons');
        const styleXboxBtn = document.getElementById('style-xbox');
        const btnSizeSlider = document.getElementById('btn-size-slider');
        const btnDec = document.getElementById('btn-dec-size');
        const btnInc = document.getElementById('btn-inc-size');

        let isMinimized = false;
        let isPanelVisibleInEdit = true;

        function setEditMode(state, showPanel) {
            isEditMode = state;
            if (!isEditMode) dragEditTouches.clear();
            pencilBtn.classList.toggle('edit-active', isEditMode);
            toggleBtn.style.display = isEditMode ? 'inline-block' : 'none';
            toggleBtn.textContent = isEditMode ? 'Sair da Edição' : 'Configurar HUD';
            panelBtn.style.display = isEditMode ? 'inline-block' : 'none';
            visBtn.style.display = isEditMode ? 'inline-block' : 'none';
            isPanelVisibleInEdit = isEditMode ? Boolean(showPanel) : false;
            editPanel.style.display = isPanelVisibleInEdit ? 'block' : 'none';
            panelBtn.textContent = isPanelVisibleInEdit ? 'Painel: Ocultar' : 'Painel: Mostrar';
            if (!isEditMode && selectedEditBtn) {
                selectedEditBtn.classList.remove('edit-selected');
                selectedEditBtn = null;
                document.getElementById('selected-btn-ctrls').style.display = 'none';
            }
        }

        pencilBtn.addEventListener('click', () => setEditMode(!isEditMode, false));
        toggleBtn.addEventListener('click', () => setEditMode(!isEditMode, !isEditMode));
        closeX.addEventListener('click', () => {
            isPanelVisibleInEdit = false;
            editPanel.style.display = 'none';
            panelBtn.textContent = 'Painel: Mostrar';
        });
        panelBtn.addEventListener('click', () => {
            isPanelVisibleInEdit = !isPanelVisibleInEdit;
            editPanel.style.display = isPanelVisibleInEdit ? 'block' : 'none';
            panelBtn.textContent = isPanelVisibleInEdit ? 'Painel: Ocultar' : 'Painel: Mostrar';
        });

        minBtn.addEventListener('click', () => {
            isMinimized = !isMinimized;
            panelBody.style.display = isMinimized ? 'none' : 'block';
            minBtn.innerHTML = isMinimized ? '&plus;' : '&minus;';
            editPanel.style.width = isMinimized ? '240px' : '295px';
            document.getElementById('fps-panel-title').textContent = isMinimized ? 'Configurar HUD (Min)' : 'Configurar HUD (Arraste)';
        });

        let pTouchStartX = 0, pTouchStartY = 0, pStartLeft = 0, pStartTop = 0;

        panelHeader.addEventListener('touchstart', (e) => {
            if (e.target.closest('button')) return;
            const touch = e.changedTouches[0];
            panelDragTouchId = touch.identifier;
            pTouchStartX = touch.clientX;
            pTouchStartY = touch.clientY;
            const rect = editPanel.getBoundingClientRect();
            pStartLeft = rect.left;
            pStartTop = rect.top;
            e.stopPropagation();
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (panelDragTouchId === null) return;
            const changed = e.changedTouches;
            for (let i = 0; i < changed.length; i++) {
                const touch = changed[i];
                if (touch.identifier === panelDragTouchId) {
                    const nLeft = Math.max(5, Math.min(viewportW - editPanel.offsetWidth - 5, pStartLeft + touch.clientX - pTouchStartX));
                    const nTop = Math.max(5, Math.min(viewportH - 50, pStartTop + touch.clientY - pTouchStartY));
                    editPanel.style.left = `${nLeft}px`;
                    editPanel.style.top = `${nTop}px`;
                    e.preventDefault();
                }
            }
        }, { passive: false });

        const endPanelDrag = (e) => {
            const changed = e.changedTouches;
            for (let i = 0; i < changed.length; i++) {
                if (changed[i].identifier === panelDragTouchId) panelDragTouchId = null;
            }
        };
        window.addEventListener('touchend', endPanelDrag);
        window.addEventListener('touchcancel', endPanelDrag);

        visBtn.addEventListener('click', () => {
            config.overlayVisible = !config.overlayVisible;
            visBtn.textContent = config.overlayVisible ? 'HUD: LIGADO' : 'HUD: DESLIGADO';
            visBtn.style.color = config.overlayVisible ? '#ffffff' : '#ff5555';
            buttonsLayer.style.display = config.overlayVisible ? 'block' : 'none';
            aimIndicator.style.display = config.overlayVisible ? 'block' : 'none';
            if (!config.overlayVisible) {
                unlockTacSprint();
                resetGyroState();
            }
            if (config.overlayVisible) ensureInputLoop();
        });

        styleIconsBtn.addEventListener('click', () => {
            config.buttonStyle = 'icons';
            styleIconsBtn.classList.add('selected');
            styleXboxBtn.classList.remove('selected');
            refreshAllButtons();
        });
        styleXboxBtn.addEventListener('click', () => {
            config.buttonStyle = 'xbox';
            styleXboxBtn.classList.add('selected');
            styleIconsBtn.classList.remove('selected');
            refreshAllButtons();
        });

        document.getElementById('sens-x').addEventListener('input', (e) => config.sensitivityX = parseFloat(e.target.value));
        document.getElementById('sens-y').addEventListener('input', (e) => config.sensitivityY = parseFloat(e.target.value));
        document.getElementById('sens-acc').addEventListener('input', (e) => config.acceleration = parseFloat(e.target.value));
        document.getElementById('drop-spin-boost').addEventListener('input', (e) => config.dropSpinBoost = parseFloat(e.target.value));
        document.getElementById('aim-smoothing').addEventListener('input', (e) => config.aimSmoothing = parseFloat(e.target.value));
        document.getElementById('anti-deadzone').addEventListener('input', (e) => config.antiDeadzone = parseFloat(e.target.value));
        document.getElementById('invert-y').addEventListener('change', (e) => config.invertY = e.target.checked);
        document.getElementById('auto-sprint').addEventListener('change', (e) => config.autoSprint = e.target.checked);
        document.getElementById('tac-sprint-lock').addEventListener('change', (e) => {
            config.tacSprintLock = e.target.checked;
            if (!config.tacSprintLock) unlockTacSprint();
        });
        document.getElementById('haptic-toggle').addEventListener('change', (e) => config.hapticFeedback = e.target.checked);

        document.getElementById('gyro-toggle').addEventListener('change', (e) => {
            config.gyroEnabled = e.target.checked;
            updateGyroListener();
            ensureInputLoop();
        });
        document.getElementById('gyro-mode').addEventListener('change', (e) => config.gyroMode = e.target.value);
        document.getElementById('gyro-sens').addEventListener('input', (e) => config.gyroSensitivity = parseFloat(e.target.value));
        document.getElementById('gyro-inv-x').addEventListener('change', (e) => config.gyroInvertX = e.target.checked);
        document.getElementById('gyro-inv-y').addEventListener('change', (e) => config.gyroInvertY = e.target.checked);

        document.getElementById('hud-opacity').addEventListener('input', (e) => {
            config.hudOpacity = parseFloat(e.target.value);
            const bg = getButtonBg(config.hudOpacity);
            btnElementsMap.forEach(btn => { btn.style.backgroundColor = bg; });
        });

        function changeSelectedButtonSize(newSize) {
            if (!selectedEditBtn) return;
            newSize = Math.max(35, Math.min(285, newSize));
            const bId = selectedEditBtn.dataset.btnId;
            config.buttons[bId].size = newSize;
            selectedEditBtn.style.width = `${newSize}px`;
            selectedEditBtn.style.height = `${newSize}px`;
            updateButtonVisual(selectedEditBtn, config.buttons[bId]);
            btnSizeSlider.value = newSize;
        }

        btnSizeSlider.addEventListener('input', (e) => changeSelectedButtonSize(parseInt(e.target.value, 10)));
        btnDec.addEventListener('click', () => {
            if (selectedEditBtn) changeSelectedButtonSize(config.buttons[selectedEditBtn.dataset.btnId].size - 8);
        });
        btnInc.addEventListener('click', () => {
            if (selectedEditBtn) changeSelectedButtonSize(config.buttons[selectedEditBtn.dataset.btnId].size + 8);
        });

        saveBtn.addEventListener('click', () => {
            saveConfig();
            alert('Layout e configurações do HUD salvos!');
        });

        resetBtn.addEventListener('click', () => {
            if (confirm('Resetar o HUD para o layout padrão?')) {
                unlockTacSprint();
                config = Object.assign({}, DEFAULT_CONFIG, { buttons: cloneDefaultButtons() });
                saveConfig();
                renderButtons();
                updateGyroListener();
                alert('HUD resetado para o padrão.');
            }
        });
    }

    function selectButtonForEdit(btnElement) {
        if (selectedEditBtn) selectedEditBtn.classList.remove('edit-selected');
        selectedEditBtn = btnElement;
        selectedEditBtn.classList.add('edit-selected');
        const bId = btnElement.dataset.btnId;
        document.getElementById('selected-btn-ctrls').style.display = 'block';
        document.getElementById('selected-btn-title').textContent = `Selecionado: ${config.buttons[bId].xboxLabel} (${config.buttons[bId].actionLabel})`;
        document.getElementById('btn-size-slider').value = config.buttons[bId].size;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createUI);
    } else {
        createUI();
    }
})();
