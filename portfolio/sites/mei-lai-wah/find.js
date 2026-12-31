/* Hours are written from the data, so a change there shows here. */
(()=>{
const card=document.querySelector('[data-find-card]');if(card&&window.M){card.textContent=M.D.card||'';card.hidden=!M.D.card}
const box=document.querySelector('[data-find-hours]');if(!box||!window.M)return;
const h=M.D.hours,say=d=>d?`${M.t12(d[0])} to ${M.t12(d[1])}`:'Closed',same=h.every(d=>say(d)===say(h[0]));
box.innerHTML=same?`<p>Every day, ${say(h[0])}</p>`:'<ul>'+[1,2,3,4,5,6,0].map(i=>`<li>${M.DN[i]}, ${say(h[i])}</li>`).join('')+'</ul>';
})();
