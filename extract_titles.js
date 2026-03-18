const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'oefeningen');
const projects = [];

for (let i = 1; i <= 50; i++) {
    const id = String(i).padStart(2, '0');
    const indexPath = path.join(baseDir, `project-${id}`, 'index.html');
    
    if (fs.existsSync(indexPath)) {
        const content = fs.readFileSync(indexPath, 'utf8');
        // Match internal h1 first for accuracy
        let titleMatch = content.match(/<h1>Project \d+: (.*?)<\/h1>/);
        if (!titleMatch) {
             titleMatch = content.match(/<title>Project \d+: (.*?) -/);
        }
        if (!titleMatch) {
            titleMatch = content.match(/<title>Project \d+: (.*?)<\/title>/);
        }
        
        if (titleMatch) {
            projects.push(titleMatch[1].trim());
        } else {
            projects.push(`Project ${id}`);
        }
    } else {
        projects.push(`Project ${id}`);
    }
}

fs.writeFileSync(path.join(__dirname, 'titles_utf8.json'), JSON.stringify(projects, null, 4), 'utf8');
console.log('Saved 50 titles to titles_utf8.json');
