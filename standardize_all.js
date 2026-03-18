const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\Users\\marou\\OneDrive - ROC Alfa-college\\Bureaublad\\cursor\\projecten';
const targetDir = path.join(__dirname, 'oefeningen');

// Files to migrate (Now processing ALL projects)
const sourceFiles = fs.readdirSync(sourceDir)
    .filter(f => f.startsWith('project-') && f.endsWith('.html'))
    .sort((a, b) => {
        const numA = parseInt(a.match(/\d+/)[0]);
        const numB = parseInt(b.match(/\d+/)[0]);
        return numA - numB;
    });

console.log(`Found ${sourceFiles.length} projects to standardize.`);

const projects = [];

const scopeCss = (css, containerId) => {
    if (!css) return '';
    // Remove comments
    let scoped = css.replace(/\/\*[\s\S]*?\*\//g, '');

    // Remove body/html styles that break the containerized layout
    scoped = scoped.replace(/min-height:\s*100vh/gi, 'min-height: 100%');
    scoped = scoped.replace(/height:\s*100vh/gi, 'height: 100%');
    scoped = scoped.replace(/body\s*{[^}]*?background:[^}]*?}/gi, (m) => m.replace(/background:/i, 'background: transparent; /* Scoped */ background-old:'));

    // Convert body/html to container reference
    scoped = scoped.replace(/(body|html)\b/gi, `#${containerId}`);

    // Prefix other selectors
    scoped = scoped.replace(/([^\r\n,{}]+)(?=[^{}]*{)/g, (match) => {
        let selector = match.trim();
        if (!selector || selector.startsWith('@') || selector.startsWith('from') || selector.startsWith('to') || selector.includes('%')) {
            return selector;
        }

        // Split complex selectors (e.g., h1, h2)
        return selector.split(',').map(s => {
            let part = s.trim();
            if (part.includes(`#${containerId}`)) return part;
            return `#${containerId} ${part}`;
        }).join(', ');
    });

    // Cleanup duplicated selectors
    scoped = scoped.replace(new RegExp(`#${containerId}\\s+#${containerId}`, 'g'), `#${containerId}`);

    // Final cleanup: remove potential duplicate headers that might be left inside
    const defaults = `
        #${containerId} {
            animation: projectFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            perspective: 1000px;
        }
        @keyframes projectFadeIn {
            from { opacity: 0; transform: translateY(30px) rotateX(-5deg); filter: blur(10px); }
            to { opacity: 1; transform: translateY(0) rotateX(0); filter: blur(0); }
        }
        #${containerId} h1, #${containerId} h2, #${containerId} .project-title {
            background: linear-gradient(to bottom, #fff, #4ecca3);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            font-weight: 800;
            margin-bottom: 28px;
            letter-spacing: -1px;
            filter: drop-shadow(0 0 15px rgba(78, 204, 163, 0.4));
        }
        #${containerId} button:not(.toggle-btn), 
        #${containerId} .btn, 
        #${containerId} .btn-primary,
        #${containerId} .demo-btn {
            background: linear-gradient(135deg, #4ecca3 0%, #10b981 100%);
            color: #0f172a;
            border: 1px solid rgba(255, 255, 255, 0.2);
            padding: 16px 32px;
            border-radius: 18px;
            font-weight: 800;
            cursor: pointer;
            transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
            box-shadow: 0 10px 25px rgba(78, 204, 163, 0.4), inset 0 0 0 1px rgba(255,255,255,0.2);
            font-family: 'Inter', sans-serif;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            font-size: 0.85rem;
            position: relative;
            overflow: hidden;
        }
        #${containerId} button:not(.toggle-btn)::after {
            content: '';
            position: absolute;
            top: 0; left: -100%;
            width: 100%; height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
            transition: 0.5s;
        }
        #${containerId} button:not(.toggle-btn):hover {
            transform: translateY(-5px) scale(1.02);
            box-shadow: 0 20px 40px rgba(78, 204, 163, 0.6);
            filter: brightness(1.2);
        }
        #${containerId} button:not(.toggle-btn):hover::after {
            left: 100%;
        }
        #${containerId} button:active {
            transform: translateY(0) scale(0.96);
        }
        #${containerId} input, #${containerId} textarea, #${containerId} select {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 18px;
            padding: 16px 24px;
            color: var(--text-main);
            outline: none;
            transition: all 0.3s;
            font-family: 'Inter', sans-serif;
            font-size: 1rem;
            backdrop-filter: blur(10px);
        }
        #${containerId} input:focus {
            border-color: #4ecca3;
            background: rgba(15, 23, 42, 0.8);
            box-shadow: 0 0 0 4px rgba(78, 204, 163, 0.2);
        }
        /* Scoped Container Styling */
        #${containerId} * {
            transition: background 0.5s ease, color 0.5s ease, border 0.5s ease;
        }

        #${containerId} .project-area, 
        #${containerId} .quiz-container, 
        #${containerId} .tracker-container,
        #${containerId} .app,
        #${containerId} .container,
        #${containerId} .board,
        #${containerId} .column,
        #${containerId} .task-column,
        #${containerId} .kanban-column {
            background: var(--surface) !important;
            backdrop-filter: var(--glass-blur) !important;
            border: 1px solid var(--border) !important;
            border-radius: 40px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1) !important;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: auto;
            min-width: 400px;
            max-width: 1000px;
        }
        
        #${containerId} [class*="card"], #${containerId} [class*="item"] {
            background: var(--surface) !important;
            color: var(--text-main) !important;
            border: 1px solid var(--border) !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
        }

        #${containerId} h1, #${containerId} h2, #${containerId} h3, #${containerId} h4 {
            color: var(--text-main) !important;
            background: none !important;
            -webkit-text-fill-color: initial !important;
            filter: none !important;
        }
        
        #${containerId} .column, #${containerId} .task-column {
            padding: 20px;
            border-radius: 24px;
            min-width: 280px;
            margin: 10px;
        }
    `;

    return defaults + scoped;
};

const generateTemplate = (proj) => {
    const scopedCss = scopeCss(proj.css, 'project-app-container');

    return `<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Project ${proj.idNum}: ${proj.title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #4ecca3;
            --primary-bright: #10b981;
            --primary-glow: rgba(78, 204, 163, 0.3);
            
            /* Dark Theme (Default) */
            --bg: #0b0f1a;
            --panel-bg: rgba(15, 23, 42, 0.9);
            --border: rgba(255, 255, 255, 0.08);
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --surface: rgba(30, 41, 59, 0.5);
            --code-bg: #0d1117;
            --glass-blur: blur(40px);
        }

        body.light-theme {
            --bg: #f0f4f8;
            --panel-bg: rgba(255, 255, 255, 0.9);
            --border: rgba(0, 0, 0, 0.08);
            --text-main: #1e293b;
            --text-muted: #64748b;
            --surface: rgba(255, 255, 255, 0.7);
            --code-bg: #f8fafc;
            --glass-blur: blur(10px);
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            font-family: 'Inter', sans-serif; 
            background: var(--bg);
            background-image: 
                radial-gradient(at 0% 0%, var(--primary-glow) 0, transparent 50%), 
                radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.05) 0, transparent 50%);
            color: var(--text-main); 
            display: flex;
            height: 100vh;
            overflow: hidden;
            transition: background 0.5s ease, color 0.5s ease;
        }

        /* Modern Scrollbar */
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { 
            background: rgba(128, 128, 128, 0.2); 
            border-radius: 20px;
            border: 2px solid transparent;
            background-clip: content-box;
        }
        ::-webkit-scrollbar-thumb:hover { background: var(--primary); }

        .side-panel {
            width: 450px;
            background: var(--panel-bg);
            backdrop-filter: var(--glass-blur);
            -webkit-backdrop-filter: var(--glass-blur);
            border-right: 1px solid var(--border);
            height: 100%;
            overflow-y: auto;
            padding: 60px 40px;
            transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
            z-index: 100;
            box-shadow: 20px 0 50px rgba(0,0,0,0.1);
        }

        .side-panel.collapsed {
            transform: translateX(-100%);
            opacity: 0;
            pointer-events: none;
        }

        .workspace {
            flex: 1;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 60px;
            overflow: auto;
            transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .project-container {
            background: var(--surface);
            backdrop-filter: blur(20px);
            border-radius: 48px;
            padding: 60px;
            width: 100%;
            max-width: 1100px;
            min-height: 400px;
            box-shadow: 0 50px 100px -20px rgba(0,0,0,0.2), inset 0 0 0 1px rgba(255,255,255,0.05);
            border: 1px solid var(--border);
            position: relative;
            display: flex;
            flex-direction: column;
            animation: containerEntrance 1s cubic-bezier(0.16, 1, 0.3, 1);
            transition: background 0.5s ease, border 0.5s ease, box-shadow 0.5s ease;
        }

        @keyframes containerEntrance {
            from { opacity: 0; transform: scale(0.95) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .toggle-btn {
            position: fixed;
            top: 30px;
            left: 30px;
            z-index: 200;
            background: var(--surface);
            backdrop-filter: blur(10px);
            color: var(--text-main);
            border: 1px solid var(--border);
            width: 50px;
            height: 50px;
            border-radius: 16px;
            cursor: pointer;
            font-size: 1.4rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s;
            box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }

        .side-panel h3 {
            font-size: 1.2rem;
            font-weight: 800;
            margin-bottom: 25px;
            color: var(--text-main);
            display: flex;
            align-items: center;
            gap: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
        }

        .side-panel h3::before {
            content: '';
            width: 4px;
            height: 20px;
            background: var(--primary);
            border-radius: 4px;
            box-shadow: 0 0 10px var(--primary-glow);
        }

        .theme-btn {
            position: fixed;
            top: 30px;
            left: 90px;
            z-index: 200;
            background: var(--surface);
            backdrop-filter: blur(10px);
            color: var(--text-main);
            border: 1px solid var(--border);
            width: 50px;
            height: 50px;
            border-radius: 16px;
            cursor: pointer;
            font-size: 1.2rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s;
            box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }

        .toggle-btn:hover, .theme-btn:hover { 
            background: var(--primary); 
            color: #0f172a;
            transform: translateY(-2px) scale(1.05);
            box-shadow: 0 15px 30px var(--primary-glow);
        }

        .back-link {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            color: var(--text-muted);
            text-decoration: none;
            font-weight: 700;
            font-size: 0.85rem;
            margin-bottom: 40px;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            transition: all 0.3s;
        }
        .back-link:hover { color: var(--primary); transform: translateX(-5px); }

        h1 { font-size: 2.2rem; font-weight: 800; margin-bottom: 12px; letter-spacing: -1px; }
        .project-meta { 
            font-size: 0.75rem; 
            color: var(--primary); 
            font-weight: 800; 
            text-transform: uppercase; 
            margin-bottom: 24px; 
            display: flex; 
            align-items: center;
            gap: 12px;
            letter-spacing: 2px;
        }
        .project-meta::before { content: ''; width: 24px; height: 1px; background: var(--primary); }
        
        h2 { font-size: 1.25rem; margin: 32px 0 16px; display: flex; align-items: center; gap: 12px; color: var(--text-main); font-weight: 700; }
        p { font-size: 1rem; line-height: 1.7; color: var(--text-muted); margin-bottom: 16px; }

        .edu-section {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 30px;
            margin-bottom: 24px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.05);
            transition: all 0.3s;
        }
        .edu-section:hover { transform: translateY(-3px); border-color: var(--primary); }

        .checklist-item {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-bottom: 12px;
            cursor: pointer;
            padding: 16px 20px;
            border-radius: 16px;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
            background: var(--surface);
            border: 1px solid var(--border);
            color: var(--text-main);
        }
        .checklist-item:hover { 
            background: var(--nav-bg); 
            border-color: var(--primary); 
            transform: translateX(8px);
        }
        .checklist-item input {
            appearance: none;
            width: 22px;
            height: 22px;
            border: 2px solid var(--primary);
            border-radius: 6px;
            position: relative;
            cursor: pointer;
            transition: all 0.2s;
            flex-shrink: 0;
            background: transparent;
        }
        .checklist-item input:checked { background: var(--primary); border-color: var(--primary); }
        .checklist-item input:checked::after {
            content: '✓';
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            color: #0f172a;
            font-size: 14px;
            font-weight: 900;
        }
        .checklist-item span, .side-panel li, .side-panel p, .side-panel span:not(.project-meta) { 
            font-size: 0.95rem; 
            color: var(--text-main) !important; 
            font-weight: 500; 
        }
        .checklist-item.done { opacity: 0.5; filter: grayscale(1); }
        .checklist-item.done span { text-decoration: line-through; }

        pre {
            background: var(--code-bg);
            padding: 24px;
            border-radius: 18px;
            overflow-x: auto;
            border: 1px solid var(--border);
            margin: 20px 0;
            box-shadow: inset 0 2px 10px rgba(0,0,0,0.1);
            transition: background 0.5s ease;
        }
        code { font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: #4ecca3; line-height: 1.6; }
        /* Custom UI - SCOPED */
        #project-app-container {
            width: 100%;
            height: 100%;
        }
        
        ${scopedCss}
    </style>
</head>
<body>
    <button class="toggle-btn" onclick="togglePanel()" title="Instructies verbergen/tonen">📖</button>
    <button class="theme-btn" id="themeToggle" onclick="toggleTheme()" title="Switch Light/Dark Mode">🌙</button>
    
    <aside class="side-panel" id="sidePanel">
        <a href="../../oefenen.html" class="back-link">← Terug naar galerij</a>
        <span class="project-meta">Project ${proj.idNum} • ${proj.level || 'Beginner'}</span>
        <h1>${proj.title}</h1>
        
        <div class="edu-section">
            <h2>🎯 Leerdoelen</h2>
            <div class="extracted-theory">${proj.theory || 'In dit project leer je de basisbeginselen van JavaScript DOM manipulatie.'}</div>
        </div>

        <div class="edu-section">
            <h2>📝 Takenlijst</h2>
            <ul class="checklist" id="checklist">
                 ${proj.steps || '<li class="checklist-item"><input type="checkbox"><span>Bouw de functionaliteit volgens de code.</span></li>'}
            </ul>
        </div>

        <div class="edu-section" style="margin-bottom: 0;">
            <h2>💻 Oplossing</h2>
            <pre><code>${proj.jsCode}</code></pre>
        </div>
    </aside>

    <main class="workspace" id="workspace">
        <div class="project-container">
            <div id="project-app-container">
                ${proj.htmlContent}
            </div>
        </div>
    </main>

    <script>
        function togglePanel() {
            const panel = document.getElementById('sidePanel');
            panel.classList.toggle('collapsed');
        }

        function toggleTheme() {
            const body = document.body;
            const btn = document.getElementById('themeToggle');
            const isLight = body.classList.toggle('light-theme');
            btn.textContent = isLight ? '☀️' : '🌙';
            localStorage.setItem('js-learn-theme', isLight ? 'light' : 'dark');
        }

        // Apply theme on load
        (function() {
            const savedTheme = localStorage.getItem('js-learn-theme');
            if (savedTheme === 'light') {
                document.body.classList.add('light-theme');
                document.getElementById('themeToggle').textContent = '☀️';
            }
        })();

        document.querySelectorAll('.checklist-item').forEach(item => {
            const cb = item.querySelector('input');
            item.addEventListener('click', (e) => {
                if(e.target !== cb) cb.checked = !cb.checked;
                item.classList.toggle('done', cb.checked);
            });
        });

        (function() {
            ${proj.rawJs}
        })();
    </script>
</body>
</html>`;
};

sourceFiles.forEach(file => {
    const filePath = path.join(sourceDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const idMatch = file.match(/project-(\d+)/);
    if (!idMatch) return;
    const idNum = idMatch[1];
    const id = idNum.padStart(2, '0');

    // Title Extraction
    let title = file.replace(/project-\d+-?/, '').replace('.html', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    if (!title || title.trim() === '') {
        const titleTagMatch = content.match(/<title>(.*?)<\/title>/i);
        if (titleTagMatch) {
            title = titleTagMatch[1].replace(/Project \d+:\s*/i, '').replace(/\s*-\s*DOM.*$/i, '').trim();
        }
    }
    if (!title) title = `Project ${idNum}`;

    // Level Extraction
    const levelMatch = content.match(/<span class="level"[^>]*>(.*?)<\/span>/i);
    const level = levelMatch ? levelMatch[1].trim() : 'Beginner';

    // CSS/JS Extraction
    const cssMatch = content.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
    const jsMatch = [...content.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
    let rawCss = cssMatch ? cssMatch[1].split('/* Project Area */')[0].trim() : '';

    // Fix the common gradient-text bug (uncommenting background-clip if found)
    rawCss = rawCss.replace(/\/\*\s*(-webkit-)?background-clip:\s*text;?\s*\*\//g, '$1background-clip: text;');

    const rawJs = jsMatch.length > 0 ? jsMatch[jsMatch.length - 1][1].split('function toggleExpansions')[0].trim() : '';

    // Sections Extraction
    const extractSection = (html, cls) => {
        const m = html.match(new RegExp(`<div class="${cls}"[^>]*>([\\s\\S]*?)<\\/div>`, 'i'));
        return m ? m[1].trim() : '';
    };

    const theoryText = extractSection(content, 'explanation') || extractSection(content, 'concepts');
    const theory = theoryText ? theoryText.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '').trim() : '';

    let steps = extractSection(content, 'step-by-step');
    if (steps) {
        const stepBlocks = [...steps.matchAll(/<div class="step"[^>]*>([\s\S]*?)<\/div>/gi)];
        if (stepBlocks.length > 0) {
            steps = stepBlocks.map(b => {
                const h = b[1].match(/<h4>(.*?)<\/h4>/i);
                const p = b[1].match(/<p>(.*?)<\/p>/i);
                return `<li class="checklist-item"><input type="checkbox"><span><strong>${h ? h[1] : 'Stap'}</strong>: ${p ? p[1] : ''}</span></li>`;
            }).join('');
        } else {
            const lis = [...steps.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
            steps = lis.length > 0 ? lis.map(l => `<li class="checklist-item"><input type="checkbox"><span>${l[1].replace(/<[^>]+>/g, '')}</span></li>`).join('') : '';
        }
    }

    // INCLUSION-FIRST EXTRACTION
    const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let bodyHtml = bodyMatch ? bodyMatch[1] : content;

    // ROBUST TAG-BALANCING EXTRACTION
    const extractBalancedDiv = (html, className) => {
        const startTagIndex = html.search(new RegExp(`<div[^>]*class=["'][^"']*${className}[^"']*["'][^>]*>`, 'i'));
        if (startTagIndex === -1) return null;

        let depth = 0;
        let pos = startTagIndex;
        const sub = html.substring(startTagIndex);

        // Find the matching closing div
        const tagRegex = /<\/?div[^>]*>/gi;
        let match;
        while ((match = tagRegex.exec(sub)) !== null) {
            if (match[0].startsWith('</')) {
                depth--;
            } else if (!match[0].endsWith('/>')) { // Avoid self-closing if any (rare for div)
                depth++;
            }
            if (depth === 0) {
                return sub.substring(0, match.index + match[0].length);
            }
        }
        return null;
    };

    const projectContainers = ['project-area', 'quiz-container', 'tracker-container', 'game-container', 'app'];
    let finalHtml = '';

    for (const container of projectContainers) {
        const extracted = extractBalancedDiv(bodyHtml, container);
        if (extracted) {
            finalHtml = extracted;
            break;
        }
    }

    // Fallback: If no specific container, use stripping logic
    if (!finalHtml) {
        finalHtml = bodyHtml;
        const tagsToStrip = ['explanation', 'concepts', 'step-by-step', 'instructions', 'tips', 'expandable', 'expand-btn', 'back-link', 'header', 'level', 'description'];
        tagsToStrip.forEach(tag => {
            const block = extractBalancedDiv(finalHtml, tag);
            if (block) {
                finalHtml = finalHtml.replace(block, '');
            } else {
                // Fallback for non-div stripping (h1, header, etc)
                finalHtml = finalHtml.replace(new RegExp(`<header[^>]*>[\\s\\S]*?<\\/header>`, 'gi'), '');
                finalHtml = finalHtml.replace(new RegExp(`<h1[^>]*>[\\s\\S]*?<\\/h1>`, 'gi'), '');
                finalHtml = finalHtml.replace(new RegExp(`<p class="${tag}"[^>]*>[\\s\\S]*?<\\/p>`, 'gi'), '');
            }
        });
    }

    // Secondary Cleanup: Remove any left-over instructional headers/titles
    finalHtml = finalHtml.replace(/<h[12][^>]*>.*?<\/h[12]>/gi, (m) => {
        const lower = m.toLowerCase();
        if (lower.includes('stap') || lower.includes('leerdoel') || lower.includes('project') || lower.includes('uitleg')) return '';
        return m;
    });

    // Final cleanup of the extracted HTML
    finalHtml = finalHtml.replace(/<script[\s\S]*?<\/script>/gi, '').trim();

    const proj = {
        idNum, id, title, level,
        css: rawCss,
        rawJs: rawJs,
        jsCode: rawJs.replace(/</g, '&lt;').replace(/>/g, '&gt;'),
        htmlContent: finalHtml,
        theory, steps
    };

    const targetFolder = path.join(targetDir, `project-${id}`);
    if (!fs.existsSync(targetFolder)) fs.mkdirSync(targetFolder, { recursive: true });
    fs.writeFileSync(path.join(targetFolder, 'index.html'), generateTemplate(proj));

    projects.push(title);
    console.log(`Standardized: Project ${id} - ${title}`);
});

// Update Gallery
const galleryPath = path.join(__dirname, 'oefenen.html');
let galleryContent = fs.readFileSync(galleryPath, 'utf8');
const projectsArrayString = JSON.stringify(projects, null, 12).replace(/\[\s+/, '[\n            ').replace(/\s+\]/, '\n        ]');
galleryContent = galleryContent.replace(/const projectList = \[[\s\S]*?\];/, `const projectList = ${projectsArrayString};`);
fs.writeFileSync(galleryPath, galleryContent);

console.log(`Successfully standardized ${projects.length} projects and updated gallery!`);
