const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const excludeDirs = ['oefeningen', 'node_modules', '.git', '.vscode'];
const excludeFiles = ['oefenen.html'];

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        const stats = fs.statSync(fullPath);
        
        if (stats.isDirectory()) {
            if (!excludeDirs.includes(file)) {
                processDirectory(fullPath);
            }
        } else if (file.endsWith('.html')) {
            if (!excludeFiles.includes(file)) {
                cleanHtmlFile(fullPath);
            }
        }
    });
}

function cleanHtmlFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Remove i18next scripts
    content = content.replace(/<script src="https:\/\/unpkg\.com\/i18next[^>]*><\/script>/g, '');
    content = content.replace(/<script src="js\/i18n-init\.js"><\/script>/g, '');
    
    // Remove Google Translate scripts
    content = content.replace(/<script[^>]*google-translate\.js[^>]*><\/script>/g, '');
    content = content.replace(/<div id="google_translate_element"[^>]*><\/div>/g, '');
    content = content.replace(/<script[^>]*translate\.google\.com[^>]*><\/script>/g, '');

    // Remove data-i18n and data-lang attributes
    content = content.replace(/\s+data-i18n="[^"]*"/g, '');
    content = content.replace(/\s+data-lang="[^"]*"/g, '');
    content = content.replace(/\s+data-translate-auto/g, '');

    // Remove language toggle buttons
    content = content.replace(/<button id="lang-toggle"[^>]*>.*?<\/button>/gs, '');

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Cleaned: ${filePath}`);
    }
}

processDirectory(rootDir);
console.log('Cleanup complete.');
