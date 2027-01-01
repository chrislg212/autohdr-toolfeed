/* Practice design: a link that would reach Taco Bell only shows a note; nothing is ordered, bought or sent. A link marked data-out opens.
  
   Maps, social and city pages open in a new tab. Every other link stays in this frame. */
(function(){
  var open=/(^|\.)(google\.com|goo\.gl|instagram\.com|facebook\.com|tiktok\.com|nyc\.gov|stcatharines\.ca)$/, box, timer;
  function say(m){
    if(!box){
      box=document.createElement('div'); box.className='sd-say'; box.setAttribute('role','status');
      if(box.showPopover) box.setAttribute('popover','manual');
      var s=document.createElement('style');
      s.textContent='.sd-say{position:fixed;inset:auto auto 28px 50%;transform:translateX(-50%);z-index:9999;margin:0;box-sizing:border-box;width:max-content;max-width:calc(100vw - 48px);padding:15px 26px 11px;border:0;border-radius:26px;background:#FFCB45;color:#1B0726;box-shadow:0 14px 44px #1b072659;font:500 17px/1.35 Overpass,system-ui,sans-serif;text-align:center;animation:sd-in .34s cubic-bezier(.2,.8,.25,1)}@keyframes sd-in{from{translate:0 40px;opacity:0}}@media(prefers-reduced-motion:reduce){.sd-say{animation:none}}.sd-say b{display:block;font-size:18px;font-weight:700}';
      document.head.appendChild(s); document.body.appendChild(box);
    }
    if(box.showPopover){ try{box.hidePopover()}catch(e){} box.showPopover() } else box.style.display='block';
    box.innerHTML='<b>Practice design</b>'; box.appendChild(document.createTextNode(m));
    clearTimeout(timer); timer=setTimeout(function(){ if(box.hidePopover) box.hidePopover(); else box.style.display='none' },5000);
  }
  function why(u){
    var h=u.href;
    return /onelink/.test(h)?'On a live site, this would open the Taco Bell app.'
      :/posh\.vip/.test(h)?'On a live site, this would open the ticket page. Nothing is booked.'
      :/wgiftcard|gift\.solutions/.test(h)?'On a live site, this would open the gift card page. Nothing is bought.'
      :/jobs\./.test(h)?'On a live site, this would open the job listings.'
      :u.protocol==='tel:'||u.protocol==='sms:'?'On a live site, this would call the restaurant.'
      :u.protocol==='mailto:'?'On a live site, this would email the restaurant. Nothing is sent.'
      :/resy|opentable|tripleseat|reservation/i.test(h)?'On a live site, this would open the booking page. Nothing is booked.'
      :!/giftcard/i.test(h)&&/chownow|toasttab|quickpos|goldbelly|order|\/product\/|fromtherestaurant|doordash|ubereats|grubhub|seamless|postmates/i.test(h)?'On a live site, this would open the ordering page. Nothing is ordered.'
      :'On a live site, this would open another page of Taco Bell.';
  }
  function press(e){
    if(e.type==='auxclick'&&e.button!==1) return;
    var a=e.target.closest&&e.target.closest('a[href],area[href]'), u;
    if(!a||a.hasAttribute('data-out')) return;
    try{u=new URL(a.href)}catch(x){return}
    var web=/^https?:$/.test(u.protocol);
    if(web&&u.host===location.host){ if(a.target&&a.target!=='_self') a.removeAttribute('target'); return }
    if(web&&open.test(u.hostname)){ a.target='_blank'; a.rel='noopener'; return }
    if(!web&&!/^(tel|mailto|sms):$/.test(u.protocol)) return;
    e.preventDefault(); e.stopImmediatePropagation(); say(why(u));
  }
  addEventListener('click',press,true); addEventListener('auxclick',press,true);
})();
