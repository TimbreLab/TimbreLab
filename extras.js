/* editor com +/−, gerenciador de presets e comparador A/B */
const orig=new Map(),DICAS={Gain:'Quantidade de saturação',Vol:'Volume de saída do bloco',Volume:'Volume do preset',Bass:'Graves',Mid:'Médios',Treble:'Agudos',Presence:'Brilho do amplificador',Level:'Nível de saída',Mix:'Quanto do efeito entra no som',Time:'Tempo das repetições, em ms',Feedback:'Número de repetições',Decay:'Duração do efeito',Depth:'Intensidade da modulação',Speed:'Velocidade da modulação',Thd:'A partir de que volume o bloco age',Sync:'Segue o BPM do preset',Tone:'Claro ou escuro'};
control=function(block,name,val,onChange,disabled){
  const{lo,hi,step}=range(block,name,val),m=live?.chain.find(s=>s.block===block)?.model,key=[liveNum,block,m,name].join('|');
  if(!orig.has(key))orig.set(key,val);const o=orig.get(key);
  const w=el('div',undefined,'ctl ex'),r=el('input'),out=el('output'),was=el('small',undefined,'mut'),back=el('button','Restaurar');
  w.title=DICAS[name]||name+' ('+block+')';r.type='range';r.min=lo;r.max=hi;r.step=step;r.value=val;r.disabled=disabled;r.setAttribute('aria-label',name);
  const paint=()=>{const v=+r.value;out.textContent=shown(name,v);was.textContent='Original: '+shown(name,o);back.disabled=disabled||v===o};
  const set=v=>{r.value=Math.min(hi,Math.max(lo,v));paint();onChange(+r.value)};
  r.oninput=()=>set(+r.value);back.onclick=()=>set(o);
  const b=(t,d)=>{const x=el('button',t);x.disabled=disabled;x.setAttribute('aria-label',(d<0?'Diminuir ':'Aumentar ')+name);x.onclick=()=>set(+r.value+d*step);return x};
  const row=el('div',undefined,'exr');row.append(b('−',-1),r,b('+',1));w.append(el('b',name),out,row,was,back);paint();return w};
const css=el('style');css.textContent='.ctls .ex{width:100%;max-width:260px}.exr{display:flex;gap:6px;align-items:center}.exr input{flex:1;min-width:0}.lf{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.lf>*{width:auto}.dif td,.dif th{padding:4px 8px;border-bottom:1px solid #8884;text-align:left}';document.head.append(css);
for(const fn of['loadPreset','openPreset']){const f=window[fn];window[fn]=(...a)=>{orig.clear();return f(...a)}}
const render0=render;render=()=>{render0();const on=live.chain.filter(s=>s.on&&s.block!=='VOL').map(s=>s.block);$('preset').querySelector('.sig')?.before(el('p','Ligados: '+(on.join(' → ')||'nenhum'),'mut'))};

const CATS=['Clean','Crunch','Drive','Solo','Ambiente','Outro'],ESTILOS=['Louvor','Sertanejo','Rock','Blues','Pop','Outro'];
const clean0=clean;clean=t=>{const c=clean0(t);if(c){c.fav=!!t.fav;c.cat=CATS.includes(t.cat)?t.cat:'';c.estilo=ESTILOS.includes(t.estilo)?t.estilo:'';c.tags=String(t.tags||'').slice(0,80);c.hist=(Array.isArray(t.hist)?t.hist:[]).slice(-5).map(h=>({d:String(h.d),a:String(h.a),v:h.v?clean0(h.v):null}))}return c};
const nota=(t,a,v)=>{t.hist=[...(t.hist||[]),{d:new Date().toLocaleString('pt-BR'),a,v}].slice(-5)};
const muda=(i,fn)=>{const l=lib();fn(l[i],l);if(!putLib(l))$('libst').textContent='O navegador não deixou salvar.';renderLib()};
const mk=(tag,props)=>Object.assign(el(tag),props);
const opcoes=(list,first,v,fn,label)=>{const s=el('select');for(const[k,t]of[['',first],...list.map(x=>Array.isArray(x)?x:[x,x])]){const o=el('option',t);o.value=k;s.append(o)}s.value=v;s.setAttribute('aria-label',label);s.onchange=()=>fn(s.value);return s};
const F={q:'',fav:false,cat:'',estilo:''};
const bar=el('div',undefined,'lf'),busca=mk('input',{type:'search',placeholder:'Buscar por nome ou tag'}),fav=el('button','★ Só favoritos');
busca.oninput=()=>{F.q=busca.value.toLowerCase();renderLib()};fav.onclick=()=>{F.fav=!F.fav;fav.className=F.fav?'pri':'';renderLib()};
bar.append(busca,fav,opcoes(CATS,'Toda categoria','',v=>{F.cat=v;renderLib()},'Categoria'),opcoes(ESTILOS,'Todo estilo','',v=>{F.estilo=v;renderLib()},'Estilo'));$('list').before(bar);
renderLib=function(){const box=$('list');box.textContent='';
  lib().forEach((t,i)=>{if((F.fav&&!t.fav)||(F.cat&&t.cat!==F.cat)||(F.estilo&&t.estilo!==F.estilo)||!(t.nome+' '+(t.tags||'')).toLowerCase().includes(F.q))return;
    const p=el('div',undefined,'lf'),preset=t.tipo==='preset',b=(x,f)=>{const n=el('button',x);n.onclick=f;p.append(n)};
    b(t.fav?'★':'☆',()=>muda(i,x=>x.fav=!x.fav));p.append(el('b',t.nome+(preset?'':' (IA)')));
    b('Abrir',()=>{if(preset)openPreset(t);else{showTone(t,false);document.querySelector('[data-t=ia]').click()}});
    b('Renomear',async()=>{const n=(await dialogo('Novo nome','Renomear',t.nome))?.trim();if(n)muda(i,x=>{nota(x,'Renomeado de '+x.nome);x.nome=n.slice(0,20)})});
    b('Duplicar',()=>muda(i,(x,l)=>l.splice(i+1,0,{...x,nome:(x.nome+' 2').slice(0,20),hist:[]})));
    p.append(opcoes(CATS,'Categoria',t.cat||'',v=>muda(i,x=>x.cat=v),'Categoria'),opcoes(ESTILOS,'Estilo',t.estilo||'',v=>muda(i,x=>x.estilo=v),'Estilo'));
    const tg=mk('input',{value:t.tags||'',placeholder:'Tags'});tg.onchange=()=>muda(i,x=>x.tags=tg.value.slice(0,80));p.append(tg);
    if(preset&&live)b('Atualizar com o atual',async()=>{if(await ask('Substituir '+t.nome+' pelo preset atual?','Substituir'))muda(i,x=>{const{hist,...old}=x;nota(x,'Atualizado',old);Object.assign(x,snapshot(x.nome))})});
    b('Exportar',()=>download([t],t.nome.replace(/[^\p{L}\p{N} _-]/gu,'')+'.json'));
    b('Excluir',async()=>{if(await ask('Excluir '+t.nome+'?','Excluir'))muda(i,(x,l)=>l.splice(i,1))});
    if(t.hist?.length){const d=el('details');d.append(el('summary','Histórico'));t.hist.forEach(h=>{const r=el('div',h.d+': '+h.a+' ','mut');if(h.v){const x=el('button','Voltar a esta versão');x.onclick=()=>muda(i,y=>{const{hist,...old}=y;Object.assign(y,h.v,{nome:y.nome});nota(y,'Versão restaurada',old)});r.append(x)}d.append(r)});p.append(d)}
    box.append(p)});
  if(!box.childNodes.length)box.append(el('p','Nenhum timbre encontrado.','mut'));drawAB()};

/* backup dos 160 presets da pedaleira */
const all=el('button','Copiar todos os presets da pedaleira');$('export').after(all);
all.onclick=async()=>{if(via!=='usb'&&via!=='bt')return $('libst').textContent='Conecte a pedaleira primeiro.';
  if(!await ask('A pedaleira vai passar por todos os presets, o que leva alguns minutos. Mudanças não gravadas serão perdidas. Continuar?','Copiar'))return;
  const was=liveNum,out=[];all.disabled=true;
  for(let n=0;n<TOTAL;n++){$('libst').textContent='Lendo preset '+(n+1)+' de '+TOTAL+'…';await loadPreset(n,true);if(liveNum!==n)break;out.push(snapshot(live.name||'Preset '+(n+1)))}
  if(was!==null)await loadPreset(was,true);all.disabled=false;
  if(out.length)download(out,'backup-pedaleira.json');$('libst').textContent=out.length+' de '+TOTAL+' presets copiados.'};

/* comparador A/B */
const ab=el('div',undefined,'card');ab.innerHTML='<h2>Comparar A/B</h2><div class="lf" id="abs"></div><div id="abr" style="overflow-x:auto"></div>';$('lib').append(ab);
let A='',B='';
function diffs(a,b){const d=[],add=(n,x,y)=>{if(String(x)!==String(y))d.push([n,x,y])};
  add('Volume',a.vol,b.vol);add('BPM',a.bpm,b.bpm);add('Ordem',a.chain.map(s=>s.block).join(' → '),b.chain.map(s=>s.block).join(' → '));
  for(const k of BLOCKS){const x=a.chain.find(s=>s.block===k),y=b.chain.find(s=>s.block===k);if(!x||!y){add(k,x?'presente':'ausente',y?'presente':'ausente');continue}
    add(k+' ligado',x.on?'Sim':'Não',y.on?'Sim':'Não');const m=s=>catBlock(k)?.models.find(z=>z.index===s.model);add(k+' modelo',m(x)?.name||x.model+1,m(y)?.name||y.model+1);
    if(x.model===y.model)(m(x)?.knobs||[]).forEach((n,j)=>add(k+' · '+n,shown(n,x.knobs[j]),shown(n,y.knobs[j])))}return d}
function drawAB(){const s=$('abs'),r=$('abr');if(!s)return;s.textContent=r.textContent='';const l=lib().map((t,i)=>[t,i]).filter(([t])=>t.tipo==='preset');
  const opts=[...(live?[['now','Preset atual']]:[]),...l.map(([t,i])=>[String(i),t.nome])],get=v=>v==='now'&&live?snapshot(live.name):lib()[v];
  s.append(opcoes(opts,'Preset A',A,v=>{A=v;drawAB()},'Preset A'),opcoes(opts,'Preset B',B,v=>{B=v;drawAB()},'Preset B'));
  const c=el('button','Comparar de novo');c.onclick=drawAB;s.append(c);
  const a=A&&get(A),b=B&&get(B);if(!a?.chain||!b?.chain)return r.append(el('p','Escolha dois presets salvos, ou o atual e um salvo.','mut'));
  const d=diffs(a,b);if(!d.length)return r.append(el('p','Nenhuma diferença.'));
  const t=el('table',undefined,'dif');[['Item','A','B'],...d].forEach((row,i)=>{const tr=el('tr');row.forEach(v=>tr.append(el(i?'td':'th',String(v))));t.append(tr)});r.append(t)}
renderLib();
