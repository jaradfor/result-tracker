const form=document.querySelector('form'), rows=[...document.querySelectorAll('tbody tr')];
const [query,section,scope,review]=form.elements;
const groups={problems:'Problems from the literature',topology:'Topology',geometry:'Algebraic geometry',shtukas:'Absolute Shtukas',arithmetic:'Arithmetic',theory:'Universal Realization Theory',earlier:'Earlier studies'};
for(const key of new Set(rows.map(r=>r.dataset.group))) section.add(new Option(groups[key]||key,key));
for(const key of new Set(rows.map(r=>r.cells[1].textContent))) scope.add(new Option(key,key));
const norm=s=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\d.]+/gu,' ').trim();
const terms=rows.map(r=>norm([...r.cells].map(cell=>cell.textContent).join(' ')+' '+(r.querySelector('.lean-check')?.title||'')+' '+r.id+' '+r.dataset.hash+' '+groups[r.dataset.group]));
function filter(){
 const q=norm(query.value).split(' ');
 rows.forEach((r,i)=>{
 const skipReview=review.value==='Lean checks'?r.cells[4].textContent==='—':
   review.value==='Standard Lean axioms only'?!r.cells[4].querySelector('.lean-standard'):
   review.value==='Temporary cutoff'?!r.cells[4].querySelector('.lean-check'):
   review.value==='Peer reviewed'?!r.cells[3].querySelector('a'):
   review.value&&r.cells[2].textContent!==review.value;
 r.hidden=!!((section.value&&section.value!==r.dataset.group)||(scope.value&&scope.value!==r.cells[1].textContent)||skipReview||!q.every(x=>terms[i].includes(x)));
 });
 form.querySelector('output').value=rows.filter(r=>!r.hidden).length+' / '+rows.length;
}
form.oninput=filter;form.onsubmit=e=>e.preventDefault();form.onreset=()=>requestAnimationFrame(filter);
const checks=new Map([['lean','Lean checks'],['standard','Standard Lean axioms only'],['cutoff','Temporary cutoff']]);
review.value=checks.get(new URLSearchParams(location.search).get('check'))||'';
function syncCheck(){
 const url=new URL(location.href);
 const key=[...checks].find(([,label])=>label===review.value)?.[0];
 if(key)url.searchParams.set('check',key);
 else url.searchParams.delete('check');
 history.replaceState(null,'',url);
}
review.addEventListener('change',syncCheck);
form.addEventListener('reset',()=>requestAnimationFrame(syncCheck));
form.hidden=false;filter();
