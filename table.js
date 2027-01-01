const form=document.querySelector('form'), rows=[...document.querySelectorAll('tbody tr')];
const [query,section,scope,review]=form.elements;
const groups={problems:'Problems from the literature',topology:'Topology',geometry:'Algebraic geometry',shtukas:'Absolute Shtukas',arithmetic:'Arithmetic',theory:'Universal Realization Theory',earlier:'Earlier studies'};
for(const key of new Set(rows.map(r=>r.dataset.group))) section.add(new Option(groups[key]||key,key));
for(const key of new Set(rows.map(r=>r.cells[1].textContent))) scope.add(new Option(key,key));
const norm=s=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\d.]+/gu,' ').trim();
const terms=rows.map(r=>norm(r.innerText+' '+(r.querySelector('.lean-check')?.title||'')+' '+r.id+' '+r.dataset.hash+' '+groups[r.dataset.group]));
function filter(){
 const q=norm(query.value).split(' ');
 rows.forEach((r,i)=>{
 const skipReview=review.selectedIndex===1?r.cells[4].textContent==='—':
   review.selectedIndex===2?!r.cells[3].querySelector('a'):
   review.selectedIndex>2&&r.cells[2].textContent!==review.value;
 r.hidden=!!((section.value&&section.value!==r.dataset.group)||(scope.value&&scope.value!==r.cells[1].textContent)||skipReview||!q.every(x=>terms[i].includes(x)));
 });
 form.querySelector('output').value=rows.filter(r=>!r.hidden).length+' / '+rows.length;
}
form.oninput=filter;form.onsubmit=e=>e.preventDefault();form.onreset=()=>requestAnimationFrame(filter);
if(new URLSearchParams(location.search).get('check')==='lean') review.selectedIndex=1;
function syncCheck(){
 const url=new URL(location.href);
 if(review.selectedIndex===1) url.searchParams.set('check','lean');
 else url.searchParams.delete('check');
 history.replaceState(null,'',url);
}
review.addEventListener('change',syncCheck);
form.addEventListener('reset',()=>requestAnimationFrame(syncCheck));
form.hidden=false;filter();
