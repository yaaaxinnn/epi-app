// 1.5 Library 網頁連結：Chromium 實際操作與截圖（電腦、手機）
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.env.OUT||'/tmp/claude-0/-home-claude/d1fb5984-118a-5eb3-864f-3695fb43e27f/scratchpad/shots15/';fs.mkdirSync(OUT,{recursive:true});
const REPO={},SHA={};let n=0;const bad=[];
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
  for(const [label,w] of [['desk',1100],['phone',390]]){
    const ctx=await b.newContext({viewport:{width:w,height:860},deviceScaleFactor:2});
    await ctx.route('https://api.github.com/**',async r=>{const q=r.request(),u=decodeURIComponent(q.url().split('?')[0]),path=u.split('/contents/')[1]||'';
      if(q.method()==='PUT'){const j=JSON.parse(q.postData());REPO[path]=Buffer.from(j.content,'base64').toString('utf8');SHA[path]='s'+(++n);return r.fulfill({status:201,contentType:'application/json',body:JSON.stringify({content:{sha:SHA[path]}})})}
      if(path&&q.method()==='GET'){if(!(path in REPO))return r.fulfill({status:404,body:'{}'});return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sha:SHA[path],size:REPO[path].length})})}
      return r.fulfill({status:404,body:'{}'})});
    await ctx.route(/fonts\.|cdn\.jsdelivr/,r=>r.abort());
    await ctx.route('https://example.org/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<title>ok</title>ok'}));
    const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    const pops=[];ctx.on('page',x=>pops.push(x));
    await p.goto('http://localhost:8766/index.html');await p.waitForTimeout(500);
    await p.evaluate(()=>{GH={owner:'yaaaxinnn',repo:'epi-data',branch:'main',path:'data/notes.json',token:'t',auto:false}});
    await p.click('.tab[data-p="library"]');
    await p.click('#ucAddBtn');await p.fill('#uc-name','高等流行病學方法 I');await p.fill('#uc-desc','方啓泰/林先和/李文宗');await p.fill('#uc-code','epm7110');await p.click('#saveUC');
    await p.click('#addUnitBtn');await p.fill('[data-ud="title"]','Week 6. 干擾作用');await p.fill('[data-ud="date"]','2026-10-14');
    await p.setInputFiles('#ua-file','/home/claude/serve/causal-prep.html');await p.waitForTimeout(500);
    await p.click('#ulkFold summary');
    await p.fill('[data-ulk="0|label"]','課程講義');await p.fill('[data-ulk="0|url"]','https://example.org/epm7110/week6');
    await p.click('[data-ulknew]');await p.fill('[data-ulk="1|url"]','www.youtube.com/watch?v=abc');
    await (await p.$('#unitForm')).screenshot({path:OUT+label+'_1_form.png'});
    await p.click('#saveUnit');await p.waitForTimeout(800);
    const uid=await p.evaluate(()=>S.units[0].id);
    const tags=await p.$$eval(`#u-${uid} .uimgs button`,a=>a.map(x=>[x.textContent.trim(),getComputedStyle(x).backgroundColor]));
    console.log(label,JSON.stringify(tags));
    if(tags.length!==3||!tags[0][0].startsWith('📄')||tags[1][0]!=='🔗 課程講義'||tags[2][0]!=='🔗 youtube.com'||tags[1][1]!==tags[0][1])bad.push(label+' 標籤不對');
    await p.screenshot({path:OUT+label+'_2_card.png'});
    await p.click(`#u-${uid} .uimgs button:nth-child(2)`);await p.waitForTimeout(500);
    const url=pops.length?pops[pops.length-1].url():'';console.log(label,'開新分頁',url);
    if(!url.startsWith('https://example.org/epm7110/week6'))bad.push(label+' 沒開新分頁');
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)bad.push(label+' 橫向溢出 '+ov);
    if(errs.length)bad.push(label+' '+errs.join('|'));
    await ctx.close();
  }
  await b.close();console.log(bad.length?'✗ '+bad.join('；'):'✓ 全部合格');process.exit(bad.length?1:0);
})();
