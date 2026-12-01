// HMI Client Script - Virtual Oven Dashboard

const tempValueElem = document.getElementById('tempValue');
const heaterBadgeElem = document.getElementById('heaterBadge');
const heaterSubtextElem = document.getElementById('heaterSubtext');
const alarmBadgeElem = document.getElementById('alarmBadge');
const alarmSubtextElem = document.getElementById('alarmSubtext');
const resetAlarmBtn = document.getElementById('resetAlarmBtn');
const actionFeedbackElem = document.getElementById('actionFeedback');
const connectionStatusElem = document.getElementById('connectionStatus');
const connectionLabelElem = document.getElementById('connectionLabel');
const lastUpdateElem = document.getElementById('lastUpdate');

// کنترل فایل صوتی آلارم (واقع در دایرکتوری sfx)
const alarmAudio = document.getElementById('alarmAudio') || new Audio('sfx/sfx.mp3');
const soundToggleBtn = document.getElementById('soundToggleBtn');
const soundIcon = document.getElementById('soundIcon');
const soundLabel = document.getElementById('soundLabel');

let isMuted = false;
let previousAlarmState = false;
let audioUnlocked = false;

// رفع محدودیت پخش خودکار مرورگر (Autoplay Policy) با اولین تعامل کاربر با صفحه
function unlockAudio() {
    if (audioUnlocked) return;
    alarmAudio.play().then(() => {
        alarmAudio.pause();
        alarmAudio.currentTime = 0;
        audioUnlocked = true;
    }).catch(() => {});
}

['click', 'touchstart', 'keydown'].forEach(eventName => {
    document.addEventListener(eventName, unlockAudio, { once: true });
});

// تابع پخش صدای آلارم
function playAlarmSound() {
    if (isMuted) return;
    try {
        alarmAudio.currentTime = 0;
        const playPromise = alarmAudio.play();
        if (playPromise !== undefined) {
            playPromise.catch(err => {
                console.warn('پخش صدای آلارم توسط مرورگر مسدود شد (نیاز به یک‌بار کلیک روی صفحه):', err);
            });
        }
    } catch (e) {
        console.error('خطا در پخش صدای آلارم:', e);
    }
}

// دکمه فعال/بی‌صدا کردن یا تست صدای آلارم
if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudio();
        isMuted = !isMuted;
        if (isMuted) {
            alarmAudio.pause();
            alarmAudio.currentTime = 0;
            soundToggleBtn.classList.add('muted');
            if (soundIcon) soundIcon.textContent = '🔇';
            if (soundLabel) soundLabel.textContent = 'صدا بی‌صدا';
        } else {
            soundToggleBtn.classList.remove('muted');
            if (soundIcon) soundIcon.textContent = '🔊';
            if (soundLabel) soundLabel.textContent = 'صدا فعال';
            playAlarmSound();
        }
    });
}

// دوره‌ی استعلام وضعیت (میلی‌ثانیه)
const POLL_INTERVAL = 1000;

// ۱. دریافت وضعیت از مسیر /status
async function fetchStatus() {
    try {
        const response = await fetch('/status');
        if (!response.ok) {
            throw new Error(`خطای سرور: ${response.status}`);
        }
        const data = await response.json();
        updateUI(data);
        setConnectionState(true);
    } catch (error) {
        console.warn('عدم موفقیت در دریافت وضعیت:', error.message);
        setConnectionState(false);
    }
}

// به‌روزرسانی اجزای رابط کاربری بر اساس داده‌های دریافتی
function updateUI(data) {
    // به‌روزرسانی دما
    if (data.Temperature !== undefined && data.Temperature !== null) {
        tempValueElem.textContent = Number(data.Temperature).toFixed(1);
    }

    // به‌روزرسانی وضعیت هیتر
    if (data.Heater) {
        heaterBadgeElem.className = 'status-badge state-on';
        heaterBadgeElem.textContent = 'روشن (ON)';
        heaterSubtextElem.textContent = 'المان حرارتی در حال گرمایش است';
    } else {
        heaterBadgeElem.className = 'status-badge state-off';
        heaterBadgeElem.textContent = 'خاموش (OFF)';
        heaterSubtextElem.textContent = 'المان حرارتی غیرفعال است';
    }

    // به‌روزرسانی وضعیت آلارم و پخش صدا
    const currentAlarmState = Boolean(data.Alarm);
    if (currentAlarmState) {
        alarmBadgeElem.className = 'status-badge state-alarm';
        alarmBadgeElem.textContent = 'هشدار فعال (ALARM)';
        alarmSubtextElem.textContent = 'دمای کوره بیش از حد مجاز است!';

        // هر بار که آلارم فعال می‌شود (تغییر از حالت عادی به آلارم)، صدا پخش می‌شود
        if (!previousAlarmState) {
            playAlarmSound();
        }
    } else {
        alarmBadgeElem.className = 'status-badge state-normal';
        alarmBadgeElem.textContent = 'عادی (Normal)';
        alarmSubtextElem.textContent = 'دمای کوره در محدوده مجاز است';
    }

    // به‌روزرسانی وضعیت قبلی آلارم برای سنجش در استعلام‌های بعدی
    previousAlarmState = currentAlarmState;

    // ثبت زمان آخرین دریافت داده
    const now = new Date();
    lastUpdateElem.textContent = now.toLocaleTimeString('fa-IR');
}

// نمایش وضعیت اتصال سرور
function setConnectionState(isConnected) {
    if (isConnected) {
        connectionStatusElem.className = 'connection-status status-connected';
        connectionLabelElem.textContent = 'متصل به سرور';
    } else {
        connectionStatusElem.className = 'connection-status status-disconnected';
        connectionLabelElem.textContent = 'قطع ارتباط با سرور';
    }
}

// ۲. ارسال فرمان ریست آلارم با متد POST به /alarm/reset
async function resetAlarm() {
    resetAlarmBtn.disabled = true;
    actionFeedbackElem.className = 'action-feedback';
    actionFeedbackElem.textContent = 'در حال ارسال دستور ریست...';

    try {
        const response = await fetch('/alarm/reset', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`خطا: ${response.status}`);
        }

        const result = await response.json();
        actionFeedbackElem.className = 'action-feedback success';
        actionFeedbackElem.textContent = 'دستور ریست با موفقیت ثبت شد.';

        // قطع فوری صدای آلارم هنگام فشردن دکمه ریست
        alarmAudio.pause();
        alarmAudio.currentTime = 0;

        // فراخوانی فوری دریافت وضعیت
        fetchStatus();
    } catch (error) {
        actionFeedbackElem.className = 'action-feedback error';
        actionFeedbackElem.textContent = 'خطا در برقراری ارتباط با کنترلر.';
        console.error('خطای ریست آلارم:', error);
    } finally {
        setTimeout(() => {
            resetAlarmBtn.disabled = false;
        }, 800);
        setTimeout(() => {
            actionFeedbackElem.textContent = '';
        }, 3500);
    }
}

// ثبت رویداد کلیک برای دکمه ریست
resetAlarmBtn.addEventListener('click', resetAlarm);

// اجرای دوره‌ای دریافت وضعیت
fetchStatus();
setInterval(fetchStatus, POLL_INTERVAL);
