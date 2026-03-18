/**
 * Professional i18next Initialization
 * Handles platform-wide translation with localized content updates.
 */
const i18nConfig = {
    lng: localStorage.getItem('js-learn-lang') || 'nl',
    fallbackLng: 'nl',
    debug: false,
    resources: {
        en: { translation: {} },
        nl: { translation: {} }
    }
};

async function initI18n() {
    try {
        // Load local JSON files
        const [enRes, nlRes] = await Promise.all([
            fetch('locales/en.json').then(res => res.json()),
            fetch('locales/nl.json').then(res => res.json())
        ]);

        i18nConfig.resources.en.translation = enRes;
        i18nConfig.resources.nl.translation = nlRes;

        await i18next.init(i18nConfig);
        updateContent();
        updateToggleState();
    } catch (error) {
        console.error('i18next initialization failed:', error);
    }
}

function updateContent() {
    // Standard text translation
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.innerText = i18next.t(key);
    });
    
    // Placeholder translation
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.setAttribute('placeholder', i18next.t(key));
    });

    // Special handling for nested elements if needed
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        el.innerHTML = i18next.t(key);
    });
}

function toggleLanguage() {
    const newLang = i18next.language === 'nl' ? 'en' : 'nl';
    i18next.changeLanguage(newLang, () => {
        updateContent();
        localStorage.setItem('js-learn-lang', newLang);
        updateToggleState();
    });
}

function updateToggleState() {
    const btn = document.getElementById('lang-toggle');
    if (btn) {
        btn.innerHTML = i18next.language === 'nl' ? '<span>🇳🇱</span> NL' : '<span>🇺🇸</span> EN';
    }
}

// Global initialization
if (typeof i18next !== 'undefined') {
    initI18n();
} else {
    const checkI18n = setInterval(() => {
        if (typeof i18next !== 'undefined') {
            initI18n();
            clearInterval(checkI18n);
        }
    }, 100);
}
