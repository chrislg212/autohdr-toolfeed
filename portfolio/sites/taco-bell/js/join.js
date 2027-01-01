// The flame, on every page: joining Taco Bell Rewards. A computer shows the code to scan, a phone goes straight to the app.
(()=>{const W=Bag.win,APP='https://tacobell.onelink.me/z7Q9/9f1dbtb3',flame=$('#flame'),path=$('path',flame).getAttribute('d');
document.body.insertAdjacentHTML('beforeend',`<dialog id="joind" aria-labelledby="jh"><button type="button" class="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
<svg class="jfl" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/><g transform="translate(5.52 10.16) scale(.54)"><path class="in" d="${path}"/></g></svg>
<h2 id="jh" tabindex="-1">Join Rewards to earn free food</h2>
<div class="jqr"><img src="img/qr.svg" width="186" height="186" alt="QR code that opens the Taco Bell app and Rewards"><p>Scan to get the app and join</p></div>
<a class="btn big" href="${APP}" target="_blank" rel="noopener">Join for free</a>
<ul><li><b>A free item</b> of your choice to start</li><li><b>10 points</b> for every $1</li><li><b>Free food</b> every 250 points</li></ul>
<a class="ln" href="rewards.html">How Rewards works</a></dialog>`);
const d=$('#joind');W.wire(d);$('.x',d).onclick=W.back;
let from=flame;
function join(e){if(d.open)return;from=e?.currentTarget||flame;const up=W.phone();W.show(d,from,up);$('#jh').focus({preventScroll:true});
  if(!calm&&window.gsap)gsap.from($$('#joind>:not(.x)'),{y:24,opacity:0,duration:.45,ease:'power3.out',stagger:.05,delay:.12,clearProps:'transform,opacity'});
  W.opened(()=>W.hide(d,up,()=>from.isConnected&&from.focus({preventScroll:true})))}
$$('#flame,[data-join]').forEach(b=>b.addEventListener('click',join));
const mb=$('#moreb');if(mb)mb.addEventListener('click',e=>{if(e.target.closest('a')){try{mb.hidePopover()}catch{}}});
window.Join={open:join,APP};
})();
