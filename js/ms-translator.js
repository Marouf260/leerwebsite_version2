/**
 * Microsoft Translator Automated Initialization
 * This script initializes the Microsoft Translator Widget or a modern equivalent
 * to provide professional, automated full-page translation.
 */
window.Microsoft = window.Microsoft || {};
window.Microsoft.Translator = {
    init: function() {
        // Load the translation script
        const script = document.createElement('script');
        script.src = 'https://www.microsofttranslator.com/ajax/v3/WidgetV3.ashx?siteData=ueO1uP8u97at076u_H73y4dYI-z0_H8u_H73-&category=9a&ctf=True&ui=true&settings=Manual&from=nl';
        script.async = true;
        document.head.appendChild(script);

        // Custom styling for the widget to match the premium theme
        const style = document.createElement('style');
        style.textContent = `
            #MicrosoftTranslatorWidget {
                top: 20px !important;
                right: 80px !important;
                background-color: rgba(15, 23, 42, 0.8) !important;
                backdrop-filter: blur(12px) !important;
                border: 1px solid rgba(255, 255, 255, 0.1) !important;
                border-radius: 12px !important;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4) !important;
                padding: 10px !important;
                z-index: 9999 !important;
            }
            #MSTW_Close { display: none !important; }
            .MSTW_Light { color: #f8fafc !important; }
            .MSTW_Logo { filter: brightness(0) invert(1) !important; }
        `;
        document.head.appendChild(style);
    }
};

// Auto-initialize
if (document.readyState === 'complete') {
    window.Microsoft.Translator.init();
} else {
    window.addEventListener('load', window.Microsoft.Translator.init);
}
