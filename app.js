'use strict';
const $=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;}
function add(parent,tag,text,cls){const e=el(tag,text,cls);parent.append(e);return e;}
function button(parent,text,fn,cls='secondary'){const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;}
function err(parent,msg){parent.replaceChildren(el('p',msg,'error'));}
function busy(parent,text){parent.replaceChildren(el('p',text,'busy'));}
function show(tab, fragment = tab) {
  document.querySelectorAll('.panel').forEach(panel => panel.hidden = panel.id !== tab);
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.tab === tab)));
  if (location.hash !== `#${fragment}`) history.replaceState(null, '', `#${fragment}`);
}
function showFromHash() {
  const fragment = location.hash.slice(1);
  if (fragment === 'youth-education') {
    show('discussion', fragment);
    $(fragment).scrollIntoView();
    return;
  }
  show(['discussion', 'game', 'meta'].includes(fragment) ? fragment : 'discussion');
}
document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => show(button.dataset.tab));
function inlineMarkdown(p,text){text.split(/(\*\*[^*]+\*\*)/).forEach(t=>{if(t.startsWith('**')&&t.endsWith('**'))p.append(el('strong',t.slice(2,-2)));else p.append(document.createTextNode(t));});}
function renderArticle(id,source){const a=$(id);let list=null;for(const line of source.split('\n')){if(!line.trim()){list=null;continue;}if(line.startsWith('# '))continue;if(line.startsWith('## ')){add(a,'h2',line.slice(3));continue;}if(line.startsWith('> ')){add(a,'blockquote',line.slice(2));continue;}if(line.startsWith('- ')){if(!list){list=el('ul');a.append(list);}inlineMarkdown(add(list,'li'),line.slice(2));continue;}inlineMarkdown(add(a,'p'),line);}}
renderArticle('article',window.ARTICLE);
renderArticle('article-02',window.ARTICLE_02);
window.addEventListener('hashchange', showFromHash);
showFromHash();
// The Pages URL identifies the public repo; a custom deployment may set window.PROJECT_REPO in content.js.
const guessed=location.hostname.endsWith('.github.io')&&location.pathname.split('/').filter(Boolean)[0]?`${location.hostname.split('.')[0]}/${location.pathname.split('/').filter(Boolean)[0]}`:'';
const repo=window.PROJECT_REPO||guessed;
if(/^[\w.-]+\/[\w.-]+$/.test(repo)){document.querySelectorAll('.repo-link').forEach(a=>a.href=`https://github.com/${repo}/${a.dataset.destination}`);$('repo-note').textContent='在 GitHub Discussions 中公开讨论。发帖需登录 GitHub。';}
else document.querySelectorAll('.repo-link').forEach(a=>{a.setAttribute('aria-disabled','true');a.onclick=e=>{e.preventDefault();$('repo-note').textContent='发布仓库并开启 Discussions 后，这两个入口才会生效。';};});
let apiReady=false;
const localApi=location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname);
const publicApi=location.origin==='https://gecho-go.github.io'&&/^\/is-language-enough(?:\/|$)/.test(location.pathname)
  ? window.PUBLIC_EXPERIMENT_API : '';
$('ai-connection').hidden=Boolean(publicApi);
function endpoint(){if(publicApi)return publicApi;const v=$('endpoint').value.trim().replace(/\/+$/,'');if(!v){if(localApi)return '';throw Error('请输入已部署的 HTTPS 实验后端地址，或先在本地启动 server.py。');}const u=new URL(v);if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('远程后端必须使用 HTTPS。');if(u.username||u.password||u.hash||u.search)throw Error('请输入不含账号、查询参数的后端地址。');return v;}
async function connect(){try{const res=await fetch(endpoint()+'/api/status',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('无法连接后端');const s=await res.json();apiReady=!!s.ready;$('api-status').textContent=apiReady?'DeepSeek 已配置':'后端未配置 · 可使用示例';$('connection-msg').textContent=apiReady?(s.requiresToken?'后端已配置，请确认访问口令。':'后端已配置。'):(publicApi?'公共 AI 尚未启用。':'请在服务端设置 DEEPSEEK_API_KEY。');}catch(e){apiReady=false;$('api-status').textContent='未连接 · 可使用内置示例';$('connection-msg').textContent=e.message;}}
$('connect').onclick=connect;
if(localApi||publicApi)connect();
async function request(mode,data){
  const base=endpoint();
  const token=publicApi?'':$('access-token').value;
  let response,result;
  try{
    response=await fetch(base+'/api/experiment',{
      method:'POST',
      headers:{'Content-Type':'application/json',...(token?{'X-Lab-Token':token}:{})},
      body:JSON.stringify({mode,data}),
      signal:AbortSignal.timeout(90000)
    });
    result=await response.json();
  }catch(error){
    if(publicApi)throw Error('AI 暂时无法连接，请稍后再试。');
    throw error;
  }
  if(!response.ok)throw Error(result.error||'实验失败');
  return result;
}
const games=[{terms:['怀旧','未来'],ops:['+'],result:{interpretation:'把怀旧的时间方向从已经过去的经历，转向对未来失去当下的预感。',candidates:[{name:'预怀旧',status:'接近已有概念：预期性怀旧',definition:'在某个时刻尚未结束时，就已经开始怀念它。',example:'抱着年幼的孩子，意识到多年后的自己将无比怀念这一刻，于是在当下同时感受到幸福和失去。',distinction:'与普通怀旧不同：怀念的对象尚未成为过去。',counterexample:'只是期待未来的一次旅行，并没有感到当下将被失去。'}],question:'对未来的失去有所预感，会让我们更珍惜当下，还是更难真正体验它？'}},{terms:['怀旧','真实记忆'],ops:['-'],result:{interpretation:'尝试去掉对亲历往事的依赖，保留对时间、地方与生活方式的情感依恋。',candidates:[{name:'虚构乡愁',status:'实验性命名，待核实',definition:'对一个自己从未生活过的时代或地方产生怀念。',example:'年轻人听见上世纪的老歌，突然想念一个自己从未到过的小镇。',distinction:'与普通怀旧的区别在于没有直接的生活记忆；也不同于单纯的历史兴趣。',counterexample:'仅仅认为某个年代的服装好看，没有怀念或情感上的归属。'}],question:'如果没有亲身记忆，怀念的对象究竟是过去，还是自己想象中的生活？'}},{terms:['无聊','未来的可能性'],ops:['-'],result:{interpretation:'将当下的无聊延伸至未来可能性的收缩。这个组合只是寻找现象的线索，并非严格等式。',candidates:[{name:'可能性窒息',status:'实验性命名，待核实',definition:'当现实生活的可预测性过高，个体因无法想象自己还会经历什么不同的人生，而产生的精神压迫感。',example:'周日下午想到明天上班，真正令人难受的不是明天，而是仿佛已经看见了未来十年的每一个明天。',distinction:'无聊是此刻没有有趣的事情；可能性窒息是觉得未来也不会有。',counterexample:'一个人对未来充满期待，只是今天暂时无事可做。'}],question:'现实中的可能性与能够想象到的可能性，是一回事吗？'}}];
let terms=['怀旧','未来'],ops=['+'];
function renderTerms(){const p=$('terms');p.replaceChildren();terms.forEach((term,i)=>{if(i){let s=add(p,'select');s.setAttribute('aria-label','运算符 '+i);['+','-'].forEach(v=>{let o=add(s,'option',v==='+'?'＋':'－');o.value=v;});s.value=ops[i-1];s.onchange=()=>{ops[i-1]=s.value;};}let input=add(p,'input');input.value=term;input.maxLength=30;input.placeholder='输入词汇';input.setAttribute('aria-label','词汇 '+(i+1));input.oninput=()=>terms[i]=input.value;if(i>=2)button(p,'×',()=>{terms.splice(i,1);ops.splice(i-1,1);renderTerms();},'remove');});$('add-term').disabled=terms.length>=4;}
for(const g of games)button($('game-presets'),g.terms.map((w,i)=>i?g.ops[i-1]+' '+w:w).join(' '),()=>{terms=[...g.terms];ops=[...g.ops];renderTerms();},'');
$('add-term').onclick=()=>{if(terms.length<4){terms.push('');ops.push('+');renderTerms();}};renderTerms();
function renderGame(j,formula,sample){if(!Array.isArray(j.candidates)||!j.candidates.length)throw Error('模型未返回候选概念');const p=$('game-result');p.replaceChildren();const c=add(p,'div',undefined,'result');add(c,'div',sample?'内置思想实验 · 非实时生成':'AI · 实验性生成','eyebrow');add(c,'div',formula,'formula');add(c,'p',j.interpretation);for(const item of j.candidates.slice(0,3)){const box=add(c,'div',undefined,'candidate');add(box,'h2',item.name);add(box,'span',item.status,'tag');add(box,'p',item.definition);add(box,'p','例子：'+item.example);add(box,'p','区别：'+item.distinction);add(box,'p','反例：'+item.counterexample);}add(c,'h3','继续思考');add(c,'p',j.question);add(c,'p','语言层面的推演；不是向量计算、诊断或原创性证明。','note');}
$('calculate').onclick=async()=>{const ts=terms.map(x=>x.trim()),os=[...ops],p=$('game-result');if(ts.some(x=>!x))return err(p,'请填写每一个词汇。');const formula=ts.map((x,i)=>i?`${os[i-1]==='+'?'＋':'－'} ${x}`:x).join(' ');const preset=games.find(g=>JSON.stringify(g.terms)===JSON.stringify(ts)&&JSON.stringify(g.ops)===JSON.stringify(os));$('calculate').disabled=true;busy(p,'正在探索语义…');try{if(!apiReady&&preset)renderGame(preset.result,formula,true);else renderGame(await request('game',{terms:ts,ops:os}),formula,false);}catch(e){if(preset)renderGame(preset.result,formula,true);else err(p,e.message);}finally{$('calculate').disabled=false;}};
const normal={word:'正常',axes:['统计普遍性','行为合理性','符合社会期待','功能状态'],cases:[{scenario:'假设某班多数学生每天熬夜学习，班级也推崇这样做。',question:'你认为这种作息正常吗？',probe:'你所说的正常，指多数人如此，还是这样做对身体和学习有益？',values:[9,3,9,2]},{scenario:'同一个班里，少数学生每天保证充足睡眠。',question:'这种作息正常吗？',probe:'如果一件事不普遍，但有合理的理由，我们应不应该称它为正常？',values:[3,9,4,9]},{scenario:'一个成年人不想结婚，也不想拥有孩子。',question:'这种选择正常吗？',probe:'是否符合周围人的期待，与是否存在问题，是同一个判断吗？',values:[4,7,3,7]},{scenario:'一个人面对亲人离世时没有哭泣。',question:'这种反应正常吗？',probe:'仅凭没有哭泣，能够判断一个人的感受或心理状态吗？',values:[4,7,3,6]},{scenario:'机器的一项参数偏离设计值，但它仍能完成当前工作。',question:'机器的运行正常吗？',probe:'能够运行、符合设计标准、长期安全可靠，这些标准相同吗？',values:[3,4,4,7]}],closing:'下一次有人说“这很正常”，你能不能先问：是哪一种正常？'};
const respect={word:'尊重',axes:['礼貌表达','自主边界','观点认同','平等对待'],cases:[{scenario:'父亲不同意成年儿子的职业选择，但没有干涉。',question:'他尊重儿子吗？',probe:'尊重是否一定包含认同？',values:[6,10,2,8]},{scenario:'员工明知老板说错了，却出于礼貌没有指出。',question:'这是尊重吗？',probe:'礼貌、服从、尊重是同一件事吗？',values:[9,5,2,4]},{scenario:'朋友公开批评你的观点，同时愿意认真听你反驳。',question:'这是尊重吗？',probe:'反对某种观点，是否等于否定持有观点的人？',values:[5,8,2,9]},{scenario:'一个人认同朋友的所有观点，却总替朋友决定该做什么。',question:'这是尊重吗？',probe:'认同与尊重自主选择，哪个更重要？也许取决于什么？',values:[7,2,10,4]},{scenario:'孩子指出父母的错误，并要求父母道歉。',question:'孩子尊重父母吗？',probe:'身份差异是否会改变你对尊重的定义？',values:[5,8,3,9]}],closing:'当你要求别人尊重你时，你究竟希望得到什么？'};
for(const w of ['正常','尊重','喜欢','努力','优秀','公平','自由'])button($('meta-presets'),w,()=>{$('word').value=w;},'');
let lesson=null,answers=[],reasons=[],isSample=false;
function validateQuiz(q){if(!q||!Array.isArray(q.axes)||q.axes.length<4||q.axes.length>6||q.axes.some(a=>typeof a!=='string'||!a.trim()||a.length>40)||!Array.isArray(q.cases)||q.cases.length!==5||q.cases.some(c=>!c||typeof c.scenario!=='string'||typeof c.question!=='string'||typeof c.probe!=='string'||!Array.isArray(c.values)||c.values.length!==q.axes.length||c.values.some(n=>!Number.isFinite(n)||n<0||n>10)))throw Error('模型未返回完整的题目及语义尺度，请重试。');return q;}
function radar(parent,q){const r=add(parent,'div',undefined,'radar');add(r,'h3',q.word+'的语义空间');add(r,'p','选择两个案例，观察不同尺度下的假设性轮廓。','note');const controls=add(r,'div',undefined,'inline');let a=add(controls,'select'),b=add(controls,'select');[a,b].forEach((s,j)=>{s.setAttribute('aria-label',j?'第二个案例':'第一个案例');q.cases.forEach((c,i)=>{const o=add(s,'option',`案例 ${i+1} · ${c.scenario.slice(0,16)}…`);o.value=i;});s.value=j;});const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 380 335');svg.setAttribute('role','img');svg.setAttribute('aria-label','案例语义尺度雷达图');r.append(svg);const legend=add(r,'div',undefined,'legend');function draw(){svg.replaceChildren();legend.replaceChildren();const count=q.axes.length,px=(i,v)=>[190+Math.sin(i*2*Math.PI/count)*v,155-Math.cos(i*2*Math.PI/count)*v];function shape(tag,attr){const n=document.createElementNS(ns,tag);Object.entries(attr).forEach(([k,v])=>n.setAttribute(k,v));svg.append(n);return n;}[20,40,60,80,100].forEach(v=>shape('polygon',{points:q.axes.map((_,i)=>px(i,v).join(',')).join(' '),stroke:'#d9dddc','stroke-width':'1',fill:'none'}));q.axes.forEach((label,i)=>{const end=px(i,100),lp=px(i,132);shape('line',{x1:190,y1:155,x2:end[0],y2:end[1],stroke:'#d9dddc'});const t=shape('text',{x:lp[0],y:lp[1]+4,'text-anchor':'middle','font-size':'12',fill:'#343737'});t.textContent=label.length>12?label.slice(0,12)+'…':label;});[a,b].forEach((s,j)=>{const color=j?'#c18f49':'#53799a',c=q.cases[Number(s.value)];shape('polygon',{points:c.values.map((v,i)=>px(i,v*10).join(',')).join(' '),stroke:color,'stroke-width':'2.5',fill:color,'fill-opacity':'.14'});const l=add(legend,'span');const dot=add(l,'span',undefined,'dot');dot.style.background=color;l.append(document.createTextNode(`案例 ${Number(s.value)+1}`));});}a.onchange=draw;b.onchange=draw;draw();add(r,'p','轮廓为人为设定或 AI 生成的概念示意，非实测数据、心理量表或真实向量；不代表你的个人分数。','note');}
function renderQuiz(){const p=$('quiz-result');p.replaceChildren();const q=lesson;add(p,'div',`${isSample?'内置示例':'AI 实时生成'} · ${answers.filter(x=>x!==null).length} / ${q.cases.length}`,'progress');for(let i=0;i<q.cases.length;i++){if(i>0&&answers[i-1]===null)break;const c=q.cases[i],box=add(p,'div',undefined,'case');add(box,'div',`案例 ${String(i+1).padStart(2,'0')}`,'eyebrow');add(box,'h3',c.scenario);add(box,'p',c.question);const choices=add(box,'div',undefined,'actions');for(const answer of ['是','不是','不确定']){const btn=button(choices,answer,()=>{answers[i]=answer;renderQuiz();},'choice');btn.setAttribute('aria-pressed',String(answers[i]===answer));}if(answers[i]!==null){add(box,'p',c.probe,'probe');const input=add(box,'textarea');input.rows=2;input.maxLength=300;input.placeholder='为什么？可以留空。';input.value=reasons[i]||'';input.oninput=()=>reasons[i]=input.value;}}
if(answers.every(x=>x!==null)){radar(p,q);const end=add(p,'div',undefined,'result');add(end,'h3','再想一次');add(end,'p',q.closing);const output=add(end,'div');const btn=button(end,'让 AI 继续追问',async()=>{btn.disabled=true;busy(output,'正在寻找可能的区分与反例…');try{const r=await request('reflect',{word:q.word,cases:q.cases.map((c,i)=>({scenario:c.scenario,answer:answers[i],reason:reasons[i]}))});output.replaceChildren();if(!Array.isArray(r.observations))throw Error('返回格式异常');r.observations.forEach(v=>add(output,'p',v));add(output,'p',r.counterquestion,'probe');add(output,'p',r.revision);}catch(e){err(output,e.message);}finally{btn.disabled=false;}},'primary');if(!apiReady&&!publicApi){btn.disabled=true;add(end,'p','继续进行个性化追问需要连接 AI。','note');}button(end,'重新开始',()=>{answers=Array(5).fill(null);reasons=Array(5).fill('');renderQuiz();});}}
$('start-quiz').onclick=async()=>{const word=$('word').value.trim(),p=$('quiz-result');if(!word)return err(p,'请先输入一个词。');$('start-quiz').disabled=true;busy(p,'正在准备不同的情境…');const preset=word==='正常'?normal:word==='尊重'?respect:null;try{isSample=!!preset&&!apiReady;try{lesson=validateQuiz(isSample?preset:await request('quiz',{word}));}catch(e){if(!preset)throw e;isSample=true;lesson=validateQuiz(preset);}answers=Array(5).fill(null);reasons=Array(5).fill('');renderQuiz();}catch(e){err(p,e.message);}finally{$('start-quiz').disabled=false;}};
