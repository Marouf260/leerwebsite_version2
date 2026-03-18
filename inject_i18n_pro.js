const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const excludeDirs = ['oefeningen', 'node_modules', '.git', '.vscode', 'locales', 'js'];
const excludeFiles = ['oefenen.html', 'cleanup_all_translations.js', 'inject_ms_translator.js', 'standardize_all.js', 'populate_projects.js'];

// Translation mapping for common elements
const commonMappings = [
    { selector: '.logo', key: 'JS Learn', literal: true },
    { selector: 'a[href="index.html"]', key: 'nav.home' },
    { selector: 'a[href="html-tutorial.html"]', key: 'nav.html' },
    { selector: 'a[href="css-tutorial.html"]', key: 'nav.css' },
    { selector: 'a[href="js-tutorials.html"]', key: 'nav.js' },
    { selector: 'a[href="react-tutorials.html"]', key: 'nav.react' },
    { selector: 'a[href="nodejs-tutorials.html"]', key: 'nav.node' },
    { selector: 'a[href="projects.html"]', key: 'nav.projects' },
    { selector: 'a[href="challenges.html"]', key: 'nav.challenges' },
    { selector: 'a[href="interview.html"]', key: 'nav.interview' },
    { selector: '.dropdown > a', key: 'nav.more' }
];

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Remove Microsoft Translator script if present
    content = content.replace(/<script src="js\/ms-translator\.js"><\/script>/g, '');

    // Add i18next scripts if not present
    if (!content.includes('i18next.min.js')) {
        const scripts = `
  <!-- i18next Translation -->
  <script src="https://unpkg.com/i18next@21.6.10/dist/umd/i18next.min.js"></script>
  <script src="js/i18n-init.js"></script>
  <button id="lang-toggle" class="theme-toggle" style="margin-right: 10px;" onclick="toggleLanguage()">NL</button>
</body>`;
        content = content.replace(/<\/body>/, scripts);
    }

    // Apply data-i18n attributes based on mappings
    commonMappings.forEach(mapping => {
        const regex = new RegExp(`(<a[^>]*href="${mapping.selector.split('"')[1]}"[^>]*>)([^<]+)(</a>)`, 'g');
        if (content.match(regex)) {
             // Simplified injection: find the tag and add the attribute
             content = content.replace(regex, `$1<span data-i18n="${mapping.key}">$2</span>$3`);
        }
    });

    // Handle the "Meer" dropdown specifically as it's often a direct text node
    content = content.replace(/(<a[^>]*>)(Meer ▾)(<\/a>)/g, `$1<span data-i18n="nav.more">Meer</span> ▾$3`);

    fs.writeFileSync(filePath, content);
}

function walk(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (!excludeDirs.includes(file)) {
                walk(fullPath);
            }
        } else if (file.endsWith('.html')) {
            if (!excludeFiles.includes(file)) {
                processFile(fullPath);
            }
        }
    });
}

walk(rootDir);
console.log('i18next injection complete.');
