const fs = require('fs');
const path = require('path');

const adminDir = path.join(__dirname, 'admin');
const files = fs.readdirSync(adminDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(adminDir, file), 'utf8');
    let original = content;

    // Replace onclick="functionName(${obj.id})" with onclick="functionName('${obj._id}')"
    content = content.replace(/onclick="([a-zA-Z0-9_]+)\(\$\{([a-zA-Z0-9_]+)\.id\}\)"/g, `onclick="$1('\${$2._id}')"`);
    
    // Replace .find(i => i.id === id) with .find(i => i._id === id)
    content = content.replace(/\.find\(([a-zA-Z0-9_]+)\s*=>\s*\1\.id\s*===/g, `.find($1 => $1._id ===`);
    
    if (content !== original) {
        fs.writeFileSync(path.join(adminDir, file), content);
        console.log('Fixed', file);
    }
});
