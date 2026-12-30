(() => {
  'use strict';
  // Only reviewed local assets are selectable. Query strings never become asset URLs.
  const examples=Object.freeze({
    stillform:Object.freeze({id:'stillform',brand:'Stillform',available:true,poster:'../a/poster.e212aa3f852ac14d.png',clip:'https://dreamthread-media.draftingboard.dev/a/proof.210d1662706adc65.mp4',fps:16,headline:['Room to','feel at home.'],wordmark:'stillform',category:'FURNITURE & LIGHT',eyebrow:'Considered objects. Everyday living.',body:['Furniture and light with a quiet presence.','Natural materials. Lasting character.'],alt:'A walnut lounge chair with oatmeal upholstery beneath an orange pendant in a daylight interior',footer:'01 / THE WALNUT COLLECTION',footerRight:'Made for the way you live.',cta:'Explore the collection',nav:['Collection','Our approach','Enquire ↗'],address:'stillform.example · fictional website',disclosure:'Stillform is a fictional furniture brand, not a client or live shop. Its preview links lead here. The generated interior and five-second camera proof demonstrate the technique—not actual inventory or completed client work.'}),
  });
  const campaigns=Object.freeze({
    general:Object.freeze({id:'general',title:'Dreamthread — Cinematic website makeovers',eyebrow:'DREAMTHREAD / CINEMATIC WEBSITE MAKEOVERS',headline:['The business','you’ve built.','The website','it deserves.'],intro:'Turn your existing website into a modern, scroll-driven experience. Up to five pages, from $399.',requestedExample:'stillform'}),
  });
  const names=new URLSearchParams(location.search).getAll('example'),choice=Object.freeze({ stillform: 'general' });
  const requested=names.length===1&&Object.hasOwn(choice,names[0])?choice[names[0]]:'general';
  const campaign=Object.hasOwn(campaigns,requested)?campaigns[requested]:campaigns.general;
  const requestedExample=campaign.requestedExample;
  const hasMatchingExample=Object.hasOwn(examples,requestedExample)&&examples[requestedExample].available;
  const example=hasMatchingExample?examples[requestedExample]:examples.stillform;
  const mode=hasMatchingExample?(campaign.id==='general'?'matched-technique-example':'matched-industry-proof'):'generic-technique-fallback';
  window.DreamthreadCampaign=Object.freeze({id:campaign.id,lead:campaign.headline.join(' '),example,mode,personalized:false});
  const $=s=>document.querySelector(s);
  function lines(node,items){node.replaceChildren();items.forEach((text,i)=>{if(i)node.append(document.createElement('br'));node.append(document.createTextNode(text))})}
  document.documentElement.dataset.industry=campaign.id;
  document.documentElement.dataset.example=example.id;
  document.title=campaign.title;
  $('meta[name=description]').content=campaign.intro+' Tailored $399; Bespoke individually quoted from $999.';
  $('.outer-intro .eyebrow').textContent=campaign.eyebrow;
  lines($('.outer-intro h2'),campaign.headline);
  $('.outer-intro>p:not(.eyebrow)').textContent=campaign.intro;
  $('.outer-intro .outer-note').textContent=hasMatchingExample?'Fictional '+example.brand+' example · illustrative, not a real client':'Fictional furniture technique demo · matching industry media is pending';
  lines($('.mobile-story h2'),campaign.headline);
  $('.mobile-story .eyebrow').textContent='DREAMTHREAD → '+example.brand.toUpperCase()+' → DREAMTHREAD';
  $('.mobile-story>p:not(.eyebrow)').textContent=campaign.intro;
  $('.mobile-story>p:last-child').textContent=hasMatchingExample?'The fictional '+example.brand+' example demonstrates the same identity and content becoming a cinematic website. The scene is illustrative—not actual client premises or products.':'This campaign currently uses a labelled furniture technique fallback. Matching industry footage is pending; no real property or restaurant is depicted.';
  if(example.id==='bnb')$('.mobile-story>p:last-child').textContent='Use this fictional B&B as your cosy base: paddle the lake, explore autumn trails, enjoy winter slopes, then come back to your room. These illustrative scenes are not verified rooms, amenities or nearby activity claims.';
  if(example.id==='thai')$('.mobile-story>p:last-child').textContent='Follow fictional Siam Ember from fresh ingredients and wok warmth to a closer sharing-table shot with several pre-set dishes and real-looking orchids behind them. This illustrative story does not depict actual premises, verified dishes or a live menu. Real dish photographs and accurate menu/allergen information would lead a customer website.';
  $('#adventure-story').setAttribute('aria-label',example.id==='thai'?'Illustrative Thai restaurant story':'Illustrative B&B adventure story');
  lines($('#hero-title'),example.headline);
  const wordmark=$('.wordmark');wordmark.replaceChildren(document.createTextNode(example.wordmark));const sub=document.createElement('span');sub.textContent=example.category;wordmark.append(sub);
  $('.hero-copy .eyebrow').textContent=example.eyebrow;
  lines($('.hero-copy .intro'),example.body);
  const cta=$('.site-cta');cta.replaceChildren(document.createTextNode(example.cta+' '));const arrow=document.createElement('span');arrow.textContent='↗';cta.append(arrow);
  [...document.querySelectorAll('.website nav a')].forEach((link,i)=>{link.textContent=example.nav[i];link.title='Fictional '+example.brand+' design preview — about this example'});
  $('#hero-image').src=example.poster;$('#hero-image').alt=example.alt;
  $('#film').setAttribute('aria-label','Illustrative cinematic journey for fictional '+example.brand+(example.id==='bnb'?', including a reversed return to the original room':''));
  $('#journey').setAttribute('aria-label','Dreamthread story containing a fictional '+example.brand+' redesign');
  $('.website nav').setAttribute('aria-label','Fictional '+example.brand+' preview navigation');
  $('footer.content span:nth-child(2)').textContent='MVP concept · '+example.brand+' is fictional';
  $('#website').setAttribute('aria-label','Fictional '+example.brand+' website preview, not a live business');
  $('.hero-bottom>span:first-child').textContent=example.footer;
  $('.hero-bottom>span:last-child').textContent=example.footerRight;
  $('.browser-chrome span:nth-child(2)').textContent=example.address;
  const disclosure=$('#preview-note p');disclosure.replaceChildren();const strong=document.createElement('strong');strong.textContent='A fictional '+example.brand+' design demonstration. ';disclosure.append(strong,document.createTextNode(example.disclosure));
  const notice=$('#campaign-notice');
  if(!hasMatchingExample){notice.hidden=false;notice.textContent='Industry footage is pending. Showing the fictional Stillform technique fallback, not a property or food example.'}
})();
