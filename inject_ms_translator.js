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
                injectTranslator(fullPath);
            }
        }
    });
}

function injectTranslator(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Don't inject if already there
    if (content.includes('js/ms-translator.js')) return;

    // Inject before </body>
    const scriptTag = '  <script src="js/ms-translator.js"></script>\n';
    if (content.includes('</body>')) {
        content = content.replace('</body>', scriptTag + '</body>');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Injected: ${filePath}`);
    }
}

processDirectory(rootDir);
console.log('Injection complete.');
