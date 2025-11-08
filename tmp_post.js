const fs = require('fs');
const url = process.argv[2];
const file = process.argv[3];
if (!url || !file) { console.error('Usage: node tmp_post.js <url> <json-file>'); process.exit(2); }
const body = fs.readFileSync(file, 'utf8');
(async () => {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    const text = await res.text();
    console.log('STATUS:'+res.status);
    console.log(text);
    process.exit(0);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
