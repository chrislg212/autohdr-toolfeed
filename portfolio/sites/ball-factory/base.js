/* Hours and "open now" in New York time, and the header. window.BBF.at(date) gives the state for any moment. */
(function(){
  var OPEN=8*60, CLOSE=18*60, TEL='718-387-5296';
  function parts(d){
    var o={};
    new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',weekday:'short',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'})
      .formatToParts(d).forEach(function(p){o[p.type]=p.value});
    return {m:+o.month,d:+o.day,w:o.weekday,min:(+o.hour)*60+(+o.minute)};
  }
  /* Nobody has published holiday hours, so on these days the page asks people to call. */
  function holiday(t){return (t.m===12&&t.d===25)||(t.m===1&&t.d===1)||(t.m===11&&t.w==='Thu'&&t.d>=22&&t.d<=28)}
  function at(d){
    var t=parts(d||new Date()), left=CLOSE-t.min, open=t.min>=OPEN&&left>0, h=holiday(t), next=holiday(parts(new Date(+(d||new Date())+864e5))), text;
    if(h) text='Holiday today. Please call first: '+TEL;
    else if(open&&left<=60) text='Open now, closes at 6 pm, in '+left+' min';
    else if(open) text='Open now, until 6 pm';
    else if(t.min<OPEN) text='Closed now, opens at 8 am today';
    else text=next?'Closed now. Holiday tomorrow, please call first: '+TEL:'Closed now, opens tomorrow at 8 am';
    return {open:open&&!h,holiday:h,next:next,min:t.min,text:text};
  }
  function show(){
    var s=at();
    document.querySelectorAll('[data-now]').forEach(function(e){
      if(e.textContent===s.text)return;
      var a=s.text.split(TEL), l;e.textContent=a[0];
      if(a.length>1){l=document.createElement('a');l.href='tel:+17183875296';l.textContent=TEL;l.style.whiteSpace='nowrap';e.append(l,a[1])}
    });
    document.documentElement.dataset.shop=s.holiday?'holiday':s.open?'open':'closed';
    document.dispatchEvent(new CustomEvent('bbf:now',{detail:s}));
  }
  window.BBF={at:at,show:show};
  show(); setInterval(show,20000); document.addEventListener('visibilitychange',show);
  var stick=document.querySelector('.stick');
  /* What scrolls under the header fades into the colour of the section it is in. */
  function under(){
    var y=stick.classList.contains('down')?(innerWidth<900?80:112):0, list=document.elementsFromPoint(innerWidth/2,y), c;
    for(var i=0;i<list.length;i++){if(stick.contains(list[i]))continue;c=getComputedStyle(list[i]).backgroundColor;if(/^rgb\(/.test(c)&&list[i].offsetWidth>innerWidth*.9){stick.style.setProperty('--under',c);return}}
    stick.style.removeProperty('--under');
  }
  function down(){stick.classList.toggle('down',scrollY>40);under()}
  if(stick){addEventListener('scroll',down,{passive:true});down()}
})();
