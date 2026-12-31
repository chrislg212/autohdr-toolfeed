/* Shared facts and the restaurant's clock. Change prices and hours here only. */
window.EAST={
  tz:'America/Toronto',lunchEnds:16*60,
  hours:{0:[720,1320],1:[690,1320],2:[690,1320],3:[690,1320],4:[690,1320],5:[690,1320],6:[720,1320]}, // minutes, Sunday = 0
  prices:{ // before tax and tip
    adult:{label:'Adults',lunch:3699,dinner:4699},
    senior:{label:'Seniors, 65 and over',lunch:3599,dinner:4499},
    k10:{label:'Kids 10 to 12',lunch:1899,dinner:2399},
    k6:{label:'Kids 6 to 9',lunch:1399,dinner:1699},
    k3:{label:'Kids 3 to 5',lunch:699,dinner:799}},
  money:c=>'$'+(c/100).toFixed(2),
  clock(at){ // {day, min} at the restaurant, whatever the visitor's own time zone
    const p=new Intl.DateTimeFormat('en-CA',{timeZone:this.tz,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(at||new Date());
    const g=t=>p.find(x=>x.type===t).value;
    return {day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday').slice(0,3)),min:+g('hour')*60+ +g('minute')}},
  time(m){const h=Math.floor(m/60),n=m%60;return (h%12||12)+(n?':'+String(n).padStart(2,'0'):'')+(h<12?' am':' pm')},
  status(at){const c=this.clock(at),[o,x]=this.hours[c.day];
    if(c.min>=o&&c.min<x)return{open:true,meal:c.min<this.lunchEnds?'lunch':'dinner',a:'Open now',b:'until '+this.time(x)};
    if(c.min<o)return{open:false,meal:'lunch',a:'Closed now',b:'opens '+this.time(o)+' today'};
    return{open:false,meal:'lunch',a:'Closed now',b:'opens '+this.time(this.hours[(c.day+1)%7][0])+' tomorrow'}}
};
(function(){const E=window.EAST,d=document;d.documentElement.classList.add('js');
  const tick=()=>{const s=E.status();d.querySelectorAll('[data-now]').forEach(n=>{n.textContent=s.a+', '+s.b})};tick();setInterval(tick,30000)})();
