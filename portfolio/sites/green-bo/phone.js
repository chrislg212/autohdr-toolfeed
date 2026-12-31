/* THE PHONE. Three small things that CSS cannot do. On a laptop this file changes nothing.
   1. The characters that sit in the bar on a laptop move to the end of each section, where there is room for them.
   2. The keyboard's own button says "next" while there is another box to fill in.
   3. Closing a part of the full menu keeps its name in sight. */
(function(){
var small=matchMedia('(max-width:899px)'),$=function(s){return document.querySelector(s)};
var rail=$('#rail'),bar=$('.bar'),go=$('#go'),main=$('main'),list=$('#list');
function place(){
  if(small.matches){if(rail.parentNode!==main)main.appendChild(rail);rail.classList.add('after')}
  else{if(rail.parentNode!==bar)bar.insertBefore(rail,go);rail.classList.remove('after')}
}
place();small.addEventListener('change',place);

$('#bag').addEventListener('focusin',function(e){
  if(!small.matches||!e.target.matches('.field input'))return;
  var a=[].filter.call(document.querySelectorAll('.ask .field input'),function(i){return i.getClientRects().length});
  a.forEach(function(i,n){i.enterKeyHint=n<a.length-1?'next':'done'});
});

list.addEventListener('click',function(e){
  var s=e.target.closest('summary');if(!s||!small.matches||!s.parentNode.open)return;
  var at=s.getBoundingClientRect().top,d=s.parentNode;
  requestAnimationFrame(function(){if(!d.open)scrollBy(0,d.getBoundingClientRect().top-at)});
});

})();
