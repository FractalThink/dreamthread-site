(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s);
  const journey = $('#journey'), website = $('#website'), imageBox = $('.image-box');
  const heroCopy = $('.hero-copy'), film = $('#film'), slider = $('#progress');
  const campaign=window.DreamthreadCampaign||{id:'general',lead:'The business you’ve built. The website it deserves.',mode:'generic-technique-fallback',example:{id:'stillform',brand:'Stillform',clip:'https://dreamthread-media.draftingboard.dev/a/proof.210d1662706adc65.mp4',fps:16}};
  const example=campaign.example,filmFPS=example.fps,isStudioFilm=example.id.startsWith('studio-'),isStoryFilm=isStudioFilm||example.id==='bnb'||example.id==='thai';
  // Preserve the original intro/morph/pullback distances; extend only the camera band.
  const filmRatio=isStoryFilm?example.duration/(81/16):1,timelineUnits=.56+.44*filmRatio;
  const introEnd=.16/timelineUnits,filmStart=.40/timelineUnits,filmEnd=1-.16/timelineUnits;
  const studioStarts=example.id==='studio-photo-beats'?[0,4.5625,9.125,13.6875,18.25]:[0,5,13,16,22];
  const studioBeats=[
    {label:'THE STUDIO',title:'Room for new ideas.',body:'An illustrative space for a different perspective.'},
    {label:'A CLOSER LOOK',title:'Focus on the details.',body:'A generated studio study—not an exact device reproduction.'},
    {label:'THE PROJECT TABLE',title:'Make space to create.',body:'Oak, daylight and a place to begin.'},
    {label:'LIGHT & MATERIAL',title:'A quieter kind of workspace.',body:'A cinematic interpretation of materials and light.'},
    {label:'THE LONG VIEW',title:'See the bigger picture.',body:'An illustrative studio. A website with a new perspective.'}
  ].map((beat,i)=>({...beat,from:studioStarts[i]}));
  const storyBeats=isStudioFilm?studioBeats:example.id==='thai'?[
    {from:0,label:'FRESH BEGINNINGS',title:'It starts with something fresh.',body:'Lime, herbs and a little anticipation.'},
    {from:3,label:'HEAT & CRAFT',title:'A little fire. A lot of soul.',body:'The warmth of the kitchen. The promise of a good meal.'},
    {from:6.5,label:'READY TO SHARE',title:'Made to share.',body:'Something bright. Something comforting. Something for the table.'},
    {from:15.1875,label:'WARM COMPANY',title:'Stay for the company.',body:'Settle in. Let the evening take its time.'},
    {from:20.25,label:'YOUR TABLE',title:'Your evening starts here.',body:'Good food. Warm company. A place at the table.'}
  ]:[
    {from:0,label:'YOUR COSY BASE',title:'Your base for big adventures.',body:'Make yourself at home. Then head out and explore.'},
    {from:10.125,label:'ON THE WATER',title:'Find your rhythm on the lake.',body:'Take a paddle. Leave the everyday behind.'},
    {from:17.75,label:'AUTUMN TRAILS',title:'Take the scenic route.',body:'Hike through the woods and watch autumn turn to gold.'},
    {from:25.375,label:'WINTER DAYS',title:'Make a day of the mountains.',body:'Fresh snow. Open slopes. A change of pace.'},
    {from:32.625,label:'HOME AGAIN',title:'After a day of adventure…',body:'Head back to your cosy base.'},
    {from:37.3125,label:'COSY NIGHTS',title:'Your cosy room is waiting.',body:'Put your feet up. Tomorrow can be another adventure.'}
  ];
  const storyLead=example.id==='thai'?.65:2.5;
  let storyIndex=-1;
  function updateStory(){
    const node=$('#adventure-story'),time=film.currentTime||0;
    const visible=isStoryFilm&&ready&&!film.hidden&&time>=storyLead&&(playback||(!staticView&&!paused&&position>filmStart&&position<=filmEnd));
    if(!visible){node.hidden=true;node.setAttribute('aria-hidden','true');return}
    // A currentTime assignment can precede decoded pixels. Keep the previous
    // caption during a seek rather than advancing the story over an old frame.
    if(film.seeking||film.readyState<2)return;
    node.hidden=false;node.setAttribute('aria-hidden','false');
    let index=0;for(let i=1;i<storyBeats.length;i++)if(time>=storyBeats[i].from)index=i;
    if(index!==storyIndex){storyIndex=index;const beat=storyBeats[index];node.querySelector('.story-eyebrow').textContent=beat.label;node.querySelector('h2').textContent=beat.title;node.querySelector('p').textContent=beat.body}
    const start=Math.max(storyLead,storyBeats[index].from),end=storyBeats[index+1]?.from??Infinity;
    node.style.opacity=reduced.matches?'1':String(clamp(Math.min((time-start)/.45,(end-time)/.35)));
  }
  document.documentElement.style.setProperty('--adventure-height',`calc(${100+320*timelineUnits}svh + ${60*(timelineUnits-1)}px)`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 760px)');
  let position = 0, staticView = reduced.matches || narrow.matches, paused = false;
  let motionOptIn = false;
  let ready = false, loading = null, blobURL = null, target = 0, raf = 0, playback = false;
  let loadController = null, gesture = false, filmFailed = false;
  let videoBlob = null, recovering = null, stalledSince = 0, heartbeat = 0;
  let recoveries = 0, lastRecoveryReason = '', recoveryTimes = [];
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a,b,t) => a + (b-a)*t;
  function set(p) {
    position = clamp(Number(p) || 0);
    const t = clamp((position-introEnd)/(filmStart-introEnd)), v = clamp((position-filmStart)/(filmEnd-filmStart));
    const intro=1-clamp(position/introEnd),outro=clamp((position-filmEnd)/(1-filmEnd));
    const ease = x => x*x*(3-2*x);
    const opening=ease(intro),closing=ease(outro);
    const compact=staticView||narrow.matches;
    const scale=compact?1:1-.36*opening-.44*closing;
    website.style.transform=compact?'none':`translate(${opening*25+closing*22}vw, ${opening*7+closing*2}vh) scale(${scale})`;
    website.style.transformOrigin='center center';
    const first=$('.outer-intro'),last=$('.outer-outro');
    first.hidden=compact||intro===0;first.style.opacity=String(opening**3);
    last.hidden=compact||outro===0;last.style.opacity=String(closing**3);
    last.style.pointerEvents=outro>.65?'auto':'none';last.inert=outro<=.65;
    const chromeHeight=36;
    $('.browser-chrome').style.height=chromeHeight+'px';
    $('.browser-chrome').style.opacity='1';
    $('.frame-state').textContent=t<.05?'BEFORE':t>.95?'AFTER':'REDESIGNING';
    $('.hero').style.height=`calc(100% - ${90+chromeHeight}px)`;
    document.body.dataset.chapter=position<introEnd?'reframe':position<filmStart?'redesign':position<filmEnd?'stillform':'handover';
    const hideAdventureCopy=isStoryFilm&&!compact&&position>filmStart&&position<=filmEnd;
    heroCopy.style.opacity=hideAdventureCopy?String(1-clamp(v/.045)):'1';
    heroCopy.inert=hideAdventureCopy&&v>=.045;
    const mobile = narrow.matches;
    website.style.width = mobile ? '100%' : `${lerp(Math.min(900,innerWidth*.94),innerWidth*.94,t)}px`;
    website.style.height = `${lerp(Math.min(610,innerHeight-130),innerHeight-130,t)}px`;
    website.style.background = `rgb(${lerp(242,247,t)},${lerp(240,245,t)},${lerp(231,240,t)})`;
    $('.site-header').style.padding = `0 ${lerp(3,5,t)}%`;
    $('.wordmark').style.fontFamily = 'Arial, sans-serif';
    $('.wordmark').style.letterSpacing = `${lerp(1,-2,t)}px`;
    $('.site-header').style.background = `rgb(${lerp(213,247,t)},${lerp(218,245,t)},${lerp(207,240,t)})`;
    $('.website nav').style.fontSize = `${lerp(11,12,t)}px`;
    $('.website nav').style.textDecoration = t < .2 ? 'underline' : 'none';
    imageBox.style.border = `${lerp(5,0,t)}px solid #b6bbb4`;
    $('.wordmark').style.fontSize = `${lerp(28,34,t)}px`;
    imageBox.style.inset = 'auto';
    imageBox.style.left = `${lerp(51,0,t)}%`;
    imageBox.style.top = `${lerp(13,0,t)}%`;
    imageBox.style.width = `${lerp(45,100,t)}%`;
    imageBox.style.height = `${lerp(56,100,t)}%`;
    $('.scrim').style.opacity = t;
    heroCopy.style.left = `${lerp(4,6,t)}%`;
    heroCopy.style.top = `${lerp(14,18,t)}%`;
    heroCopy.style.color = t < .82 ? '#1c1f22' : '#fff';
    heroCopy.style.background = t > .05 && t < .82 ? '#f7f5f0f5' : 'transparent';
    heroCopy.style.padding = t > .05 && t < .82 ? '16px' : '0';
    heroCopy.style.maxWidth = `${lerp(44,mobile?82:48,t)}%`;
    $('#hero-title').style.fontSize = `${lerp(mobile?30:38,mobile?58:Math.min(94,innerWidth*.06),t)}px`;
    $('#hero-title').style.letterSpacing = `${lerp(-1,-3,t)}px`;
    $('.intro').style.fontSize = `${lerp(12,14,t)}px`;
    $('.site-cta').style.color = t < .25 ? '#214f9d' : 'inherit';
    $('.hero-bottom').style.opacity = t;
    $('.hero-bottom').style.color = t < .5 ? '#1c1f22' : '#fff';
    slider.value = String(Math.round(position*1000));
    $('#phase-label').textContent = compact ? (narrow.matches ? 'Static view · widen your window above 760px for scroll motion' : 'Static view · Reduce Motion detected · motion is optional') : position<introEnd?'01 / '+campaign.lead:position<filmStart?'02 / Clearer pages. Same business.':position<filmEnd?'03 / Inside '+example.brand+' — cinematic technique demo':'04 / A better website starts with what you have.';
    $('#story-caption').textContent = compact?'Your business. A clearer website. Illustrative cinematic footage.':position<introEnd?'A fictional redesign example: the same business, with a new perspective.':position<filmStart?'Same name. Same photograph. Same words. More room.':position<filmEnd?'You are inside '+example.brand+'’s fictional cinematic website.':'Dreamthread refreshes your website—not your identity. Export or optional hosting.';
    const cue=$('.example-scroll-cue');
    cue.hidden=compact||intro===0;
    cue.style.opacity=String(opening**3);
    if(!cue.hidden){
      const frame=website.getBoundingClientRect(),stage=$('.stage').getBoundingClientRect();
      cue.style.left=(frame.left-stage.left)+'px';
      cue.style.top=(frame.top-stage.top-42)+'px';
      cue.style.width=frame.width+'px';
    }
    target = v;
    // Warm the blob/decoder while the layout is changing, not at the camera boundary.
    if (!staticView && !paused && position >= introEnd && !filmFailed) loadFilm().then(queueSeek).catch(()=>{});
    if (ready && !playback && !paused && !staticView) queueSeek();
    if ((position<=filmStart||(example.id==='bnb'&&position>filmEnd))&&!playback) film.hidden=true;
    updateStory();
  }
  function mediaError(error) {
    if (error?.name === 'AbortError') return;
    filmFailed = true; ready = false; film.hidden = true;updateStory();
    $('#film-status').textContent = 'Film unavailable. The same-image website and readable static story remain available.';
    $('#play-film').disabled = true;
    $('#retry-film').hidden = false;
  }
  function decodeFilm(url) {
    return new Promise((resolve,reject)=>{
      const finish=error=>{
        clearTimeout(timer);
        film.removeEventListener('loadeddata',loaded);
        film.removeEventListener('error',failed);
        error?reject(error):resolve();
      };
      const loaded=()=>finish(),failed=()=>finish(Error('Video decode failed'));
      const timer=setTimeout(()=>finish(Error('Video decode timed out')),10000);
      film.addEventListener('loadeddata',loaded);
      film.addEventListener('error',failed);
      film.src=url;film.load();
    });
  }
  function expectedTime() {
    if(!Number.isFinite(film.duration)||film.duration<=0)return null;
    const frame=Math.min(Math.floor(target*film.duration*filmFPS),Math.round(film.duration*filmFPS)-1);
    return Math.min((frame+.5)/filmFPS,film.duration-.001);
  }
  function wantsScrollFilm(){return !document.hidden&&!staticView&&!paused&&!playback&&position>filmStart&&(example.id!=='bnb'||position<=filmEnd)}
  async function recoverFilm(reason) {
    if(recovering)return recovering;
    if(loading)return loading;
    if(!videoBlob||filmFailed)return;
    const now=Date.now();recoveryTimes=recoveryTimes.filter(t=>now-t<60000);
    if(recoveryTimes.length>=2){mediaError(Error('Repeated decoder stall'));return}
    recoveryTimes.push(now);recoveries++;lastRecoveryReason=reason;
    ready=false;film.hidden=true;film.pause();updateStory();
    cancelAnimationFrame(raf);raf=0;stalledSince=0;
    $('#film-status').textContent='Restoring camera motion at your scroll position…';
    recovering=(async()=>{
      const previous=blobURL;
      blobURL=URL.createObjectURL(videoBlob);
      if(previous)URL.revokeObjectURL(previous);
      await decodeFilm(blobURL);
      ready=true;
      $('#film-status').textContent='Camera motion restored. Continue scrolling.';
      if(gesture&&!staticView&&!paused){try{await film.play();film.pause()}catch{}}
    })().catch(error=>{mediaError(error);throw error}).finally(()=>{
      recovering=null;
      if(wantsScrollFilm()&&ready)queueSeek();
    });
    return recovering;
  }
  function checkFilm() {
    if(!wantsScrollFilm()||!ready||loading||recovering||filmFailed){stalledSince=0;return}
    const time=expectedTime();
    const stalled=film.seeking||film.readyState<2||film.error||time===null||Math.abs(film.currentTime-time)>.09;
    if(!stalled){stalledSince=0;return}
    queueSeek();
    if(!stalledSince)stalledSince=performance.now();
    if(performance.now()-stalledSince>2000)recoverFilm('seek/readiness watchdog').catch(()=>{});
  }
  function startHeartbeat(){if(!heartbeat)heartbeat=setInterval(checkFilm,500)}
  async function loadFilm(explicit=false) {
    if (recovering) return recovering;
    if (ready) return;
    if ((staticView && !explicit) || filmFailed) return;
    if (loading) return loading;
    loadController = new AbortController();
    loading = (async()=>{
      $('#film-status').textContent = 'Loading the landscape camera proof…';
      const response = await fetch(example.clip,{signal:loadController.signal});
      if (!response.ok) throw Error(`Film HTTP ${response.status}`);
      videoBlob = await response.blob();
      if (blobURL) URL.revokeObjectURL(blobURL);
      blobURL = URL.createObjectURL(videoBlob);
      await decodeFilm(blobURL);
      ready = true;
      $('#film-status').textContent = `Landscape camera proof · ${film.duration.toFixed(2)} seconds. Not a native portrait film.`;
      if (gesture && !staticView && !playback) {
        try { await film.play(); film.pause(); } catch {}
      }
    })().catch(e=>{mediaError(e);throw e}).finally(()=>{loading=null});
    return loading;
  }
  function queueSeek() {
    if (raf || !ready || playback || paused || staticView) return;
    raf=requestAnimationFrame(()=>{
      raf=0;
      if (film.seeking) return;
      const time=expectedTime();
      if(time===null||film.readyState<2||film.error)return;
      if (Math.abs(film.currentTime-time)>.012) {
        try{film.currentTime=time}catch{recoverFilm('seek assignment failed').catch(()=>{})}
      }
      else if (position > filmStart) showDecoded();
    });
  }
  function showDecoded() {
    // Thai holds its final table frame behind the restored hero during pullback.
    // B&B retains its approved black-to-bedroom-poster return unchanged.
    const paint=()=>{if(position>filmStart&&(example.id!=='bnb'||position<=filmEnd)&&!staticView&&!paused)film.hidden=false;updateStory()};
    // loadeddata/seeked establish decoded readiness; hidden video need not paint an RVFC.
    if (film.readyState >= 2 && !film.seeking) requestAnimationFrame(paint);
  }
  film.addEventListener('seeked',()=>{if(playback){updateStory();return}showDecoded();queueSeek()});
  film.addEventListener('timeupdate',updateStory);
  function scrollProgress() {
    if (staticView || paused || playback) return;
    const r=journey.getBoundingClientRect(),distance=journey.offsetHeight-innerHeight+60;
    set(distance>0?(60-r.top)/distance:1);
  }
  let scrollRAF=0;
  addEventListener('scroll',()=>{if(!scrollRAF)scrollRAF=requestAnimationFrame(()=>{scrollRAF=0;$('.controls').classList.toggle('outside-story',journey.getBoundingClientRect().bottom<=60);scrollProgress()})},{passive:true});
  let width=innerWidth;
  addEventListener('resize',()=>{if(width===innerWidth)return;width=innerWidth;adapt()},{passive:true});
  function manual(p) {
    stopPlayback();
    if (!staticView&&!paused) {
      const y=journey.getBoundingClientRect().top+scrollY-60+p*(journey.offsetHeight-innerHeight+60);
      scrollTo(0,y);
    }
    set(p);
  }
  slider.disabled=false;
  slider.addEventListener('input',()=>manual(Number(slider.value)/1000));
  document.querySelectorAll('[data-position]').forEach(b=>{b.disabled=false;b.addEventListener('click',()=>manual(b.dataset.position==='0'?introEnd:filmStart))});
  function stopPlayback(){playback=false;film.pause();film.controls=false;film.hidden=true;if(isStoryFilm){heroCopy.style.opacity='1';heroCopy.inert=false}$('#play-film').textContent='Play landscape film';updateStory()}
  $('#pause').disabled=false;
  $('#pause').addEventListener('click',()=>{
    stopPlayback();paused=!paused;
    document.body.classList.toggle('static',staticView||paused);
    if(paused){loadController?.abort();film.pause();film.hidden=true;set(filmStart)}else scrollProgress();
    $('#pause').textContent=paused?'Resume scroll view':'Use static view';
  });
  $('#play-film').disabled=false;
  $('#play-film').addEventListener('click',async()=>{
    if(playback){stopPlayback();return}
    gesture=true;
    set(filmStart);
    playback=true;
    if(isStoryFilm){heroCopy.style.opacity='0';heroCopy.inert=true}
    $('#play-film').textContent='Stop landscape film';
    try {
      await loadFilm(true);
      if(!playback)return;
      film.currentTime=0;film.controls=true;
      await film.play();film.hidden=false;updateStory();
      website.scrollIntoView({block:'center',behavior:'instant'});
    } catch(e){stopPlayback();mediaError(e)}
  });
  film.addEventListener('ended',()=>{$('#play-film').textContent='Replay landscape film';playback=false;film.controls=false;if(isStoryFilm){stopPlayback();set(filmStart)}});
  async function prime(){gesture=true;if(ready&&!playback&&!staticView){try{await film.play();film.pause();queueSeek()}catch{}}}
  addEventListener('pointerdown',prime,{once:true,passive:true});
  addEventListener('keydown',prime,{once:true});
  function adapt(){
    stopPlayback();staticView=narrow.matches||(reduced.matches&&!motionOptIn);
    document.body.classList.toggle('static',staticView||paused);
    if(staticView){loadController?.abort();set(filmStart)}else scrollProgress();
    $('#pause').hidden=staticView;
    $('#enable-motion').hidden=!staticView||narrow.matches;
  }
  $('#enable-motion').addEventListener('click',()=>{
    motionOptIn=true;gesture=true;paused=false;
    $('#pause').textContent='Use static view';
    adapt();manual(0);
  });
  reduced.addEventListener('change',()=>{motionOptIn=false;adapt()});narrow.addEventListener('change',adapt);
  function resumeFilm(reason) {
    cancelAnimationFrame(raf);raf=0;
    cancelAnimationFrame(scrollRAF);scrollRAF=0;
    startHeartbeat();
    scrollProgress();
    if(wantsScrollFilm()&&videoBlob&&!filmFailed){
      if(reason==='back-forward cache'||film.seeking||film.readyState<2||film.error||!film.currentSrc)
        recoverFilm(reason).catch(()=>{});
      else queueSeek();
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      film.pause();if(playback)stopPlayback();
      cancelAnimationFrame(raf);raf=0;cancelAnimationFrame(scrollRAF);scrollRAF=0;
      clearInterval(heartbeat);heartbeat=0;stalledSince=0;
    }else resumeFilm('tab visible');
  });
  addEventListener('pageshow',event=>resumeFilm(event.persisted?'back-forward cache':'page shown'));
  addEventListener('pagehide',event=>{
    clearInterval(heartbeat);heartbeat=0;
    // A BFCache page retains its ready flag and video; keep its blob alive too.
    if(!event.persisted){loadController?.abort();if(blobURL)URL.revokeObjectURL(blobURL)}
  });
  film.addEventListener('error',()=>{
    if(ready&&!loading&&!recovering&&wantsScrollFilm())recoverFilm('decoder error').catch(()=>{});
  });
  $('#retry-film').addEventListener('click',()=>{
    filmFailed=false;ready=false;recoveryTimes=[];
    $('#retry-film').hidden=true;$('#play-film').disabled=false;gesture=true;
    if(videoBlob)recoverFilm('explicit retry').catch(()=>{});
    else loadFilm(true).then(queueSeek).catch(()=>{});
  });
  $('#brief-form fieldset').disabled=false;
  document.querySelectorAll('[data-tier]').forEach(link=>link.addEventListener('click',()=>{
    $('#package').value=link.dataset.tier;
    $('#brief-status').textContent='';
  }));
  $('#brief-form').addEventListener('submit',event=>{
    event.preventDefault();
    const form=event.currentTarget,input=$('#url');
    input.setCustomValidity('');
    let url;
    try{url=new URL(input.value);if(!['http:','https:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password)throw Error('Invalid URL')}
    catch{input.setCustomValidity('Enter a complete http:// or https:// website URL without login details.');input.reportValidity();return}
        const bookingInput=$('#booking');bookingInput.setCustomValidity('');
    let bookingURL='';
    if(bookingInput.value.trim()){
      try{const b=new URL(bookingInput.value);if(!['http:','https:'].includes(b.protocol)||!b.hostname.includes('.')||b.username||b.password)throw Error('Invalid booking URL');bookingURL=b.href}
      catch{bookingInput.setCustomValidity('Enter a complete http:// or https:// service URL without login details.');bookingInput.reportValidity();return}
    }
    const selected=form.elements.package.value;
    const data={type:'LOCAL DREAMTHREAD BRIEF — NOT SUBMITTED',niche:campaign.id,campaign:{id:campaign.id,exampleId:example.id,mode:campaign.mode,personalized:false},businessName:form.elements.property.value.trim(),site:url.href,actionURL:bookingURL,keep:form.elements.keep.value,package:selected,pricing:{currency:'USD',previewOnly:true,startingPrice:selected==='tailored-399'?399:999,basis:selected==='tailored-399'?'One-time launch offer; final terms before purchase':'Individual quote required; not a fixed $999 order'},created:new Date().toISOString(),notice:'Local draft only. No site fetched, request submitted, charge or render. Editor and checkout are not live here.'};
    const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=u;a.download='dreamthread-brief.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
    $('#brief-status').textContent='Brief prepared as a local JSON download. Nothing was submitted, charged or rendered.';
  });
  $('#url').addEventListener('input',()=>$('#url').setCustomValidity(''));
  $('#booking').addEventListener('input',()=>$('#booking').setCustomValidity(''));
  window.StillformDemo={set,get:()=>position,status:()=>({ready,staticView,paused,filmFailed,playback,recovering:!!recovering,recoveries,lastRecoveryReason,timeline:{introEnd,filmStart,filmEnd,units:timelineUnits},duration:film.duration,story:{index:storyIndex,visible:!$('#adventure-story').hidden}})};
  adapt();startHeartbeat();
})();
