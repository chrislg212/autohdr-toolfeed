/* Sample design: a link that would reach the real restaurant only shows a note; nothing is ordered, booked or sent.
   Maps, social and city pages open in a new tab. Every other link stays in this frame. */
(function(){
  var open=/(^|\.)(google\.com|goo\.gl|instagram\.com|facebook\.com|tiktok\.com|nyc\.gov|stcatharines\.ca)$/, box, timer;
  function say(m){
    if(!box){
      box=document.createElement('div'); box.className='sd-say'; box.setAttribute('role','status');
      if(box.showPopover) box.setAttribute('popover','manual');
      var s=document.createElement('style');
      s.textContent='.sd-say{position:fixed;inset:auto auto 104px 50%;transform:translateX(-50%);z-index:9999;margin:0;box-sizing:border-box;width:max-content;max-width:calc(100vw - 48px);padding:14px 20px;border:2px solid #121110;border-radius:8px;background:#f0bd62;color:#121110;font:500 16px/1.4 system-ui,sans-serif;text-align:center}.sd-say b{display:block;font-size:18px;font-weight:700}';
      document.head.appendChild(s); document.body.appendChild(box);
    }
    if(box.showPopover){ try{box.hidePopover()}catch(e){} box.showPopover() } else box.style.display='block';
    box.innerHTML='<b>Sample design</b>'; box.appendChild(document.createTextNode(m));
    clearTimeout(timer); timer=setTimeout(function(){ if(box.hidePopover) box.hidePopover(); else box.style.display='none' },3500);
  }
  function why(u){
    var h=u.href;
    return u.protocol==='tel:'||u.protocol==='sms:'?'On a live site, this would call the restaurant.'
      :u.protocol==='mailto:'?'On a live site, this would email the restaurant. Nothing is sent.'
      :/resy|opentable|tripleseat|reservation/i.test(h)?'On a live site, this would open the booking page. Nothing is booked.'
      :!/giftcard/i.test(h)&&/chownow|toasttab|quickpos|goldbelly|order|\/product\/|fromtherestaurant|doordash|ubereats|grubhub|seamless|postmates/i.test(h)?'On a live site, this would open the ordering page. Nothing is ordered.'
      :'On a live site, this would open another page of the restaurant.';
  }
  function press(e){
    if(e.type==='auxclick'&&e.button!==1) return;
    var a=e.target.closest&&e.target.closest('a[href],area[href]'), u;
    if(!a) return;
    try{u=new URL(a.href)}catch(x){return}
    var web=/^https?:$/.test(u.protocol);
    if(web&&u.host===location.host){ if(a.target&&a.target!=='_self') a.removeAttribute('target'); return }
    if(web&&open.test(u.hostname)){ a.target='_blank'; a.rel='noopener'; return }
    if(!web&&!/^(tel|mailto|sms):$/.test(u.protocol)) return;
    e.preventDefault(); e.stopImmediatePropagation(); say(why(u));
  }
  addEventListener('click',press,true); addEventListener('auxclick',press,true);
})();
