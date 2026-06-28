const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  // For files directly in src/pages/ (not subdirectories)
  if (path.dirname(filePath) === pagesDir) {
    if (content.includes('../../context/')) {
      content = content.replace(/\.\.\/\.\.\/context\//g, '../context/');
      changed = true;
    }
    if (content.includes('../../services/')) {
      content = content.replace(/\.\.\/\.\.\/services\//g, '../services/');
      changed = true;
    }
    if (content.includes('../../components/')) {
      content = content.replace(/\.\.\/\.\.\/components\//g, '../components/');
      changed = true;
    }
    if (content.includes('../../utils/')) {
      content = content.replace(/\.\.\/\.\.\/utils\//g, '../utils/');
      changed = true;
    }
    if (content.includes('../../hooks/')) {
      content = content.replace(/\.\.\/\.\.\/hooks\//g, '../hooks/');
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Fixed imports in ${filePath}`);
  }
}

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      // do not traverse subdirectories like auth or employees because they actually need ../../
    } else {
      if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
        fixImportsInFile(fullPath);
      }
    }
  }
}

traverse(pagesDir);
console.log("Done");
