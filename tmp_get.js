const url = process.argv[2];
if (!url) { console.error('usage'); process.exit(2); }
(async ()=>{
  try {
    const res = await fetch(url);
    console.log('STATUS:'+res.status);
    const text = await res.text();
    console.log(text);
  } catch(err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
