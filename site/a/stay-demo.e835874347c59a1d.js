(() => {
  'use strict';
  if(window.DreamthreadCampaign?.id!=='bnb')return;
  const $=s=>document.querySelector(s),dialog=$('#stay-dialog'),rooms=$('#stay-rooms'),reservation=$('#reservation-demo'),title=$('#stay-title'),description=$('#stay-description'),form=$('#reservation-form'),arrival=$('#stay-arrival'),departure=$('#stay-departure'),guests=$('#stay-guests'),result=$('#reservation-result'),error=$('#reservation-error'),film=$('#film');
  let trigger=null,previousOverflow='';
  const iso=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const today=iso(new Date());arrival.min=today;
  function nextDay(value){const d=new Date(value+'T12:00:00');d.setDate(d.getDate()+1);return iso(d)}
  departure.min=nextDay(today);
  function clearResult(){result.hidden=true;result.textContent='';error.textContent='';departure.setCustomValidity('')}
  function view(which){
    const reserve=which==='reserve';rooms.hidden=reserve;reservation.hidden=!reserve;
    title.textContent=reserve?'Reservation demo':'Explore rooms';
    description.textContent=reserve?'Try selecting dates. This is a local preview—not a reservation service.':'A cosy base for your adventures. One illustrative room, not a real property listing.';
    dialog.querySelectorAll('[data-stay-view]').forEach(button=>{if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed',String(button.dataset.stayView===which))});
    clearResult();
    if(!reserve){const image=$('#stay-room-image');image.src=window.DreamthreadCampaign.example.poster}
    title.focus({preventScroll:true});
  }
  function open(which,event){
    event?.preventDefault();trigger=event?.currentTarget||document.activeElement;
    if(!dialog.open){previousOverflow=document.body.style.overflow;document.documentElement.classList.add('stay-modal-open');document.body.style.overflow='hidden';film.pause();dialog.showModal()}
    view(which);
  }
  const roomLinks=[$('.site-cta'),$('.website nav a:first-child')],reserveLinks=[$('.site-reserve'),$('.website nav a:last-child')];
  $('.site-reserve').hidden=false;$('.booking-demo-note').hidden=false;
  const compactNav=matchMedia('(max-width:760px)'),roomNav=roomLinks[1],reserveNav=reserveLinks[1];
  roomNav.setAttribute('aria-label','Explore rooms — illustrative preview');reserveNav.setAttribute('aria-label','Make a reservation — demo only');
  function fitNav(){roomNav.textContent=compactNav.matches?'Rooms':'Explore rooms';reserveNav.textContent=compactNav.matches?'Reserve ↗':'Reservations ↗'}
  compactNav.addEventListener('change',fitNav);fitNav();
  for(const [links,which] of [[roomLinks,'rooms'],[reserveLinks,'reserve']])for(const link of links){link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-controls','stay-dialog');link.title=which==='rooms'?'Explore illustrative rooms — demo only':'Reservation demo — no real booking';const arrow=link.querySelector('span');if(arrow)arrow.textContent='→';link.addEventListener('click',event=>open(which,event))}
  dialog.querySelectorAll('[data-stay-view]').forEach(button=>button.addEventListener('click',()=>view(button.dataset.stayView)));
  $('#stay-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;document.documentElement.classList.remove('stay-modal-open');trigger?.focus({preventScroll:true})});
  // A pending explicit film load must not start playing behind an open modal.
  film.addEventListener('play',()=>{if(dialog.open)film.pause()});
  form.addEventListener('input',()=>{clearResult();if(arrival.value)departure.min=nextDay(arrival.value)});
  form.addEventListener('invalid',()=>{clearResult();error.textContent='Please choose valid dates and a guest count. This is a demo only.'},true);
  const days=value=>{const [y,m,d]=value.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000};
  form.addEventListener('submit',event=>{
    event.preventDefault();clearResult();
    if(departure.value&&arrival.value&&departure.value<=arrival.value)departure.setCustomValidity('Departure must be after arrival.');
    if(!form.reportValidity())return;
    const nights=days(departure.value)-days(arrival.value),count=Number(guests.value);
    if(!Number.isInteger(nights)||nights<1||arrival.value<today||!Number.isInteger(count)||count<1||count>8){error.textContent='Choose today or a future arrival, a later departure and a valid demo guest count.';return}
    result.textContent=`Reservation preview only: Lakeside Room, ${count} guest${count===1?'':'s'}, ${arrival.value} to ${departure.value} (${nights} night${nights===1?'':'s'}). Nothing was sent. No booking has been made and no availability or price has been confirmed.`;
    result.hidden=false;result.focus({preventScroll:true});
  });
})();
