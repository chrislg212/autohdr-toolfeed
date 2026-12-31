// Hours: every day 11 AM to 1 AM, New York time. Fills every [data-now].
function openNow(d){const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d||new Date()),g=t=>+p.find(x=>x.type==t).value,m=g('hour')*60+g('minute');
  return m>=660?'Open until 1 AM':m<30?'Open until 1 AM':m<60?'Closes at 1 AM, call first':'Opens at 11 AM'}
function tick(){document.querySelectorAll('[data-now]').forEach(e=>e.textContent=openNow())}
tick();setInterval(tick,30000);
