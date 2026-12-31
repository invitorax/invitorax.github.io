
'use strict';

const invitationDetails = {whatsapp: ''};

function setupVenue() {
  const address = document.querySelector('.venue-address');
  const copy = document.querySelector('.copy-address');
  const live = document.querySelector('.address-panel [role="status"]');
  let reset;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.textContent = 'Copied';
      live.textContent = 'Address copied';
      clearTimeout(reset);
      reset = setTimeout(() => {
        copy.textContent = 'Copy address';
        live.textContent = '';
      }, 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      live.textContent = 'Address selected. Use Copy to copy it.';
    }
  });
}

function setupRsvp() {
  const form=document.getElementById('rsvp-form');
  const toggle=document.getElementById('event-toggle');
  const label=toggle.querySelector('span');
  const menu=document.getElementById('event-options');
  const send=document.getElementById('rsvp-send');
  const draft=document.getElementById('rsvp-copy');
  const status=document.getElementById('rsvp-status');
  const whatsapp=/^\d{8,15}$/.test(invitationDetails.whatsapp);
  let message='';
  if(whatsapp) send.querySelector('.rsvp-action-label').textContent='Continue to WhatsApp';
  function showOptions(open) {menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('svg').style.transform=open?'rotate(180deg)':'';}
  function update() {
    const fields=new FormData(form);
    const guest=String(fields.get('guest') || '').trim();
    const events=fields.getAll('event');
    const people=fields.get('people');
    const valid=Boolean(guest && events.length && people);
    label.textContent=events.length?events.length+' Selected':'Select Event';
    toggle.style.color=events.length?'#6e3704':'rgba(0,0,0,.4)';
    form.elements.people.style.color=people?'#6e3704':'rgba(0,0,0,.4)';
    send.setAttribute('aria-disabled',String(!valid));
    send.style.cursor=valid?'pointer':'not-allowed';
    send.style.opacity=valid?'1':'.5';
    draft.hidden=true;
    status.hidden=true;
    if(valid) {
      message="As-salamu alaykum! I'd like to RSVP.\nName: "+guest+"\nEvent(s): "+events.join(', ')+"\nNumber of People: "+people;
      send.href=whatsapp?'https://wa.me/'+invitationDetails.whatsapp+'?text='+encodeURIComponent(message):'#rsvp-copy';
    } else send.removeAttribute('href');
  }
  send.addEventListener('click',async event=>{
    if(whatsapp || !send.hasAttribute('href')) return;
    event.preventDefault();
    status.hidden=false;
    status.textContent='RSVP message copied.';
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      draft.hidden=false;
      draft.value=message;
      draft.select();
      status.textContent='RSVP message ready to copy.';
    }
  });
  toggle.addEventListener('click',()=>showOptions(menu.hidden));
  document.addEventListener('pointerdown',e=>{if(!toggle.parentElement.contains(e.target)) showOptions(false);});
  form.addEventListener('keydown',e=>{if(e.key==='Escape' && !menu.hidden) {showOptions(false);toggle.focus();}});
  form.addEventListener('focusout',e=>{if(e.relatedTarget && !toggle.parentElement.contains(e.relatedTarget)) showOptions(false);});
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  form.addEventListener('submit',e=>{e.preventDefault();if(send.hasAttribute('href'))send.click();});
  update();
}
setupVenue();
setupRsvp();
