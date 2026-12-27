// Deterministic provider contract fixture. Never submits a real booking.
export const calendarFixture = `<!doctype html><html><head><style>body{font:16px Arial;margin:24px}button,input{display:block;margin:16px 0;padding:12px}main{max-width:460px}</style></head><body><main id="stage"></main><script>
const stage=document.getElementById('stage');
const event=(name,height)=>{parent.postMessage({event:name},'*');parent.postMessage({event:'calendly.page_height',payload:{height}},'*')};
function dates(){stage.innerHTML='<h1>Select a Date & Time</h1><button id="date">Pick available date</button>';document.getElementById('date').onclick=times;event('calendly.event_type_viewed',620)}
function times(){stage.innerHTML='<h1>Available times</h1><button id="time">7:30pm</button><button id="back">Back to dates</button>';document.getElementById('time').onclick=()=>{stage.insertAdjacentHTML('beforeend','<button id="next">Next</button>');document.getElementById('next').onclick=details};document.getElementById('back').onclick=dates;event('calendly.date_selected',900)}
function details(){stage.innerHTML='<h1>Enter Details</h1><label>Name<input name="name"></label><label>Email<input type="email" name="email"></label><button id="back">Back to times</button>';document.getElementById('back').onclick=times;event('calendly.date_and_time_selected',1700)}
dates();</script></body></html>`;
