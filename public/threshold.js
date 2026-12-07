'use strict';
const experienceKey='inner-orbit-experience-v1';
const celestialForms={masculine:{label:'Avatar 1',front:'assets/form-masculine-front.webp',seat:'assets/form-masculine-seat.webp'},feminine:{label:'Avatar 2',front:'assets/forge-avatar-v2.webp',seat:'assets/soul-seat.webp'},androgynous:{label:'Avatar 3',front:'assets/form-androgynous-front.webp',seat:'assets/form-androgynous-seat.webp'}};
let experience={version:1,seen:false,form:'feminine',sound:false,volume:.2},experienceStorage=true;
try{const old=JSON.parse(localStorage.getItem(experienceKey)||'null');if(!old){const legacy=JSON.parse(localStorage.getItem('inner-orbit-experience')||'{}');experience.sound=legacy.sound===true}if(old){experience={...experience,...old,sound:old.sound===true,seen:old.seen===true};if(!celestialForms[experience.form])experience.form='feminine';experience.volume=Math.max(0,Math.min(1,Number(experience.volume)||0))}}catch{experienceStorage=false}
// Migrate existing guest preferences without touching identity or progress.
const listeningModes={both:'Music + Effects',music:'Music Only',effects:'Effects Only',silence:'Silence'};
if(!listeningModes[experience.listeningMode])experience.listeningMode=experience.sound?'both':'silence';
experience.effectsVolume=Number.isFinite(experience.effectsVolume)?Math.max(0,Math.min(1,experience.effectsVolume)):.2;
if(!listeningModes[experience.lastListeningMode]||experience.lastListeningMode==='silence')experience.lastListeningMode='both';
experience.sound=experience.listeningMode!=='silence';
let thresholdReturn='discover',thresholdFlight=null,thresholdMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function saveExperience(){try{localStorage.setItem(experienceKey,JSON.stringify(experience));return true}catch{experienceStorage=false;return false}}
function identityAsset(pose='front'){return celestialForms[experience.form][pose]}
function thresholdInstrument(){
 const bars=[];for(let i=0;i<78;i++){let x,y,nx,ny;if(i<19){x=858;y=665-i*320/18;nx=-1;ny=0}else if(i<59){const t=Math.PI-(i-19)*Math.PI/39;x=1146+288*Math.cos(t);y=345-270*Math.sin(t);nx=Math.cos(t);ny=-Math.sin(t)}else{x=1434;y=345+(i-59)*320/18;nx=1;ny=0}bars.push(`<line data-frequency="${i}" data-x="${x}" data-y="${y}" data-nx="${nx}" data-ny="${ny}" x1="${x}" y1="${y}" x2="${x+nx*10}" y2="${y+ny*10}"/>`)}
 const spirals=[0,2.094,4.189].map(offset=>{let d='';for(let i=0;i<150;i++){const t=i*.065,r=8*Math.exp(.34*t),x=1146+r*Math.cos(t+offset),y=425+r*Math.sin(t+offset);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)+' '}return `<path d="${d}"/>`}).join('');
 return `<svg class="threshold-instrument portal-arch-instrument" viewBox="0 0 1536 1024" aria-hidden="true"><defs><clipPath id="portal-opening"><path d="M995 660V350A151 145 0 0 1 1297 350V660Z"/></clipPath><radialGradient id="portal-core"><stop stop-color="#ffe5ff" stop-opacity=".8"/><stop offset=".18" stop-color="#e1a2ff" stop-opacity=".6"/><stop offset=".6" stop-color="#8b35ce" stop-opacity=".25"/><stop offset="1" stop-color="#290f69" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#portal-opening)" class="portal-opening"><rect x="995" y="205" width="302" height="455" fill="#4a0d88" opacity=".3"/><g class="portal-vortex"><image href="assets/nebula-cloud.webp" x="896" y="175" width="500" height="500" opacity=".52"/><g class="portal-spirals">${spirals}</g><g class="portal-harmonics"><circle cx="1146" cy="425" r="34"/><circle cx="1146" cy="425" r="68"/><circle cx="1146" cy="425" r="102"/><polygon points="1146,347 1213.5,386 1213.5,464 1146,503 1078.5,464 1078.5,386"/></g><circle cx="1146" cy="425" r="130" fill="url(#portal-core)"/></g></g><g class="instrument-frequencies portal-frequency-bars" stroke="currentColor" stroke-linecap="round">${bars.join('')}</g></svg>`
}
const portalArtwork = { width: 1536, height: 1024, x: 1146, y: 425 };
let thresholdSceneObserver;

function sizeThresholdScene() {
 const environment = document.querySelector('.threshold-environment');
 const stage = environment.querySelector('.threshold-stage');
 const world = environment.parentElement;
 const fit = () => {
  const width = environment.clientWidth;
  const compact = matchMedia('(max-width: 1000px)').matches;
  const inset = compact ? 16 : 0;
  const height = Math.min(environment.clientHeight, window.innerHeight);
  const portraitPhone = matchMedia('(max-width: 480px) and (orientation: portrait)').matches;
  const span = portraitPhone ? 2 * (portalArtwork.width - portalArtwork.x) : portalArtwork.width;
  const scale = Math.max(width / span, (height - inset) / portalArtwork.height);
  const stageWidth = portalArtwork.width * scale;
  const archX = portalArtwork.x * scale;
  const left = compact ? width / 2 - archX : Math.min(0, Math.max(width - stageWidth, width * .75 - archX));
  Object.assign(stage.style, {
   width: stageWidth + 'px', height: portalArtwork.height * scale + 'px',
   left: left + 'px', top: inset + 'px',
  });
  world.style.setProperty('--portal-x', left + archX + 'px');
  world.style.setProperty('--portal-y', inset + portalArtwork.y * scale + 'px');
 };
 fit();
 thresholdSceneObserver?.disconnect();
 if (window.ResizeObserver) {
  thresholdSceneObserver = new ResizeObserver(entries => {
   try {
    fit();
   } catch (e) {
    console.error('[ResizeObserver] sizeThresholdScene fit failed', e);
   }
  });
  thresholdSceneObserver.observe(environment);
 }
}

// Discover is already loaded with the shell. Warm and decode its hero during setup.
let thresholdPanorama;
function preloadThresholdDestination() {
 if (thresholdReturn !== 'discover' || thresholdPanorama) return;
 thresholdPanorama = new Image();
 thresholdPanorama.src = 'assets/celestial-panorama.webp';
 thresholdPanorama.decode?.().catch(() => {});
}

function threshold(){return `<section class="threshold-world" aria-labelledby="threshold-title"><div class="threshold-environment"><div class="threshold-stage" aria-hidden="true"><img class="threshold-gateway-art" src="assets/threshold-gateway.webp" width="1536" height="1024" alt=""><div class="threshold-portal">${thresholdInstrument()}</div></div></div><button type="button" id="threshold-enter">Enter the Portal</button><a href="#${thresholdReturn}" class="threshold-skip" id="threshold-bypass">Skip introduction ↗</a><div class="threshold-narrative"><span class="threshold-wordmark">INNER ORBIT</span><span class="eyebrow">THE THRESHOLD · YOUR UNIVERSE AWAITS</span><h1 id="threshold-title" tabindex="-1">Boldly go where<br>you've <em>always been.</em></h1><p class="threshold-subtitle">The greatest unexplored universe is your own.</p><p class="threshold-support">Choose your celestial form. Set the sound of your journey. Discover what awaits within.</p><fieldset class="threshold-forms"><legend>Choose your celestial form</legend><p>Select the avatar that represents you. You can change it anytime.</p><div class="threshold-form-options">${Object.entries(celestialForms).map(([id,f])=>`<button type="button" data-base-form="${id}" aria-pressed="${experience.form===id}"><img src="${f.front}" alt="${f.label}, celestial form" width="180" height="260"><span><span class="form-name-sr">${f.label}</span><small>${experience.form===id?'Selected ✦':'Choose this form'}</small></span></button>`).join('')}</div></fieldset><fieldset class="threshold-sound"><legend>How would you like to enter?</legend><div>${[['sound','Enter with Sound','Gentle celestial ambience.'],['silence','Enter in Silence','A quieter journey.']].map(([id,title,copy])=>`<button type="button" data-entry-sound="${id}" aria-pressed="${experience.sound===(id==='sound')}"><span aria-hidden="true">${id==='sound'?'♫':'☾'}</span><strong>${title}</strong><small>${copy}</small></button>`).join('')}</div><p>You can change your sound and volume anytime.</p></fieldset><div class="threshold-entry-actions"><button id="threshold-begin" class="enter-universe">Begin My Journey <span aria-hidden="true">↗</span></button><button id="threshold-still" aria-pressed="${!thresholdMotion}">${thresholdMotion?'Pause preview motion':'Enable preview motion'}</button></div><p id="threshold-status" role="status">${experienceStorage?'Preferences stay in this browser. No account required.':'Browser storage is unavailable. Preferences last for this visit.'}</p></div><div class="threshold-resonance"><span id="instrument-status">Soundscape preview · no audio playing</span><small>THE CELESTIAL RESONATOR</small><button type="button" data-preview-music>▶ Play music preview</button></div></section>`}
function opusPath(wavPath){return wavPath.replace(/\.wav$/i,'.opus').replace('assets/audio/','assets/audio/opus/')}
function audioSources(wavPath){return [opusPath(wavPath),wavPath]}
const soundCues={selection:{file:'crystal-selection.wav',sources:audioSources('assets/audio/crystal-selection.wav'),label:'Crystal selection'},glimmer:{file:'star-glimmer.wav',sources:audioSources('assets/audio/star-glimmer.wav'),label:'Star glimmer'},focus:{file:'focus-whoosh.wav',sources:audioSources('assets/audio/focus-whoosh.wav'),label:'Airy focus whoosh'},travel:{file:'realm-travel.wav',sources:audioSources('assets/audio/realm-travel.wav'),label:'Stellar travel'},arrival:{file:'gateway-arrival.wav',sources:audioSources('assets/audio/gateway-arrival.wav'),label:'Gateway arrival'},milestone:{file:'milestone-light.wav',sources:audioSources('assets/audio/milestone-light.wav'),label:'Milestone illumination'},'chart-focus':{file:'chart-focus.wav',sources:audioSources('assets/audio/chart-focus.wav'),label:'Chart focus'},starforge:{file:'starforge-customize.wav',sources:audioSources('assets/audio/starforge-customize.wav'),label:'Starforge customization'}};
const experienceAudio={context:null,master:null,effects:null,effectVoices:[],effectMedia:[],effectBuffers:new Map(),cueTicket:0,analyser:null,audio:null,blocked:false,error:'',
 get playing(){return !!(this.audio&&!this.audio.paused&&!this.audio.ended&&!this.blocked&&(!this.context||this.context.state==='running'))},
 build(){const a=this.audio=new Audio('/assets/audio/celestial-healing.mp3');a.id='celestial-music-player';a.hidden=true;document.body.append(a);a.loop=true;a.preload='metadata';a.volume=experience.volume;const AC=window.AudioContext||window.webkitAudioContext;if(AC){try{const c=this.context=new AC();this.analyser=c.createAnalyser();this.analyser.fftSize=256;this.analyser.smoothingTimeConstant=.72;this.master=c.createGain();this.master.gain.value=0;const source=c.createMediaElementSource(a);source.connect(this.analyser);this.analyser.connect(this.master);this.master.connect(c.destination);this.effects=c.createGain();this.effects.gain.value=0;this.effects.connect(c.destination);a.volume=1;c.addEventListener('statechange',()=>this.ui())}catch{this.context=null;this.analyser=null;this.master=null}}['playing','pause','waiting','ended','loadedmetadata'].forEach(event=>a.addEventListener(event,()=>this.ui()));a.addEventListener('timeupdate',()=>this.ui());a.addEventListener('error',()=>{this.blocked=true;this.error='The music file could not load. Select Play music to retry.';this.ui()})},
 get active(){return this.playing||!!(this.effectsEnabled&&this.context?.state==='running')},
 get musicEnabled(){return experience.sound&&['both','music'].includes(experience.listeningMode)},
 get effectsEnabled(){return experience.sound&&['both','effects'].includes(experience.listeningMode)},
 async chooseMode(mode){if(!listeningModes[mode])return false;experience.listeningMode=mode;if(mode==='silence'){this.mute();return true;}experience.lastListeningMode=mode;return this.enable()},
 async enable(){
  if(experience.listeningMode==='silence')experience.listeningMode=experience.lastListeningMode;
  experience.sound=true;worldPrefs.sound=true;saveWorldPrefs();saveExperience();
  try{if(!this.audio)this.build();this.error='';
   const resumed=this.context?this.context.resume():Promise.resolve();
   if(this.musicEnabled){
    if(this.audio.error)this.audio.load();
    try{await Promise.all([resumed,this.audio.play()])}catch{
     throw Error('Background audio failed to start.');
    }
   }else{this.audio.pause();await resumed;}
   this.blocked=!!(this.context&&this.context.state!=='running');if(this.blocked)throw Error('Audio context is suspended');
   this.fade(experience.volume);this.effectsGain();this.ui();return true;
  }catch(e){this.blocked=true;this.error='Playback did not start. Choose a listening mode or Enable sound to retry.';this.ui();return false;}
 },
 fade(v){v=this.musicEnabled?v:0;if(this.master&&this.context){this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setTargetAtTime(v,this.context.currentTime,.12)}else if(this.audio)this.audio.volume=v},
 effectsGain(){if(this.effects&&this.context)this.effects.gain.setValueAtTime(this.effectsEnabled?experience.effectsVolume:0,this.context.currentTime);if(!this.effectsEnabled)this.stopEffects()},
 effectStatus(message){const el=document.getElementById('effect-state');if(el)el.textContent=message},
 stopEffects(){this.cueTicket++;this.effectStatus('Effects stopped.');this.effectVoices.forEach(o=>{try{o.stop()}catch{}});this.effectVoices=[];this.effectMedia.forEach(a=>{a.pause();a.currentTime=0});this.effectMedia=[]},
 async playCue(name){
  const cue=soundCues[name];if(!cue||!this.effectsEnabled)return false;
  this.stopEffects();const ticket=this.cueTicket;this.effectStatus('Loading: '+cue.label);
  if(!this.context||!this.effects){if(typeof Audio!=='function'){this.effectStatus('Sound effects are unavailable in this browser.');return false}
   for(const src of cue.sources){
    const media=new Audio(src);media.preload='auto';media.volume=experience.effectsVolume;this.effectMedia=[media];
    media.onended=()=>{this.effectMedia=this.effectMedia.filter(item=>item!==media);if(ticket===this.cueTicket)this.effectStatus('Finished: '+cue.label)};
    media.onerror=()=>{if(ticket===this.cueTicket)this.effectStatus('Effect file could not load: '+cue.label)};
    try{await media.play();if(ticket!==this.cueTicket){media.pause();return false}this.effectStatus('Playing: '+cue.label);return true}catch{}
   }
   if(ticket===this.cueTicket)this.effectStatus('Playback was blocked. Select Play selected effect to retry.');return false
  }
  if(this.context.state!=='running')return false;
  let buffer;
  if(!this.effectBuffers.has(name)){
    const loadBuffer = async () => {
      for(const src of cue.sources){
        try{
          const r = await fetch(src);
          if(!r.ok) continue;
          const bytes = await r.arrayBuffer();
          return this.context.decodeAudioData(bytes);
        }catch(e){}
      }
      throw Error('Audio unavailable');
    };
    this.effectBuffers.set(name,loadBuffer().catch(e=>{this.effectBuffers.delete(name);throw e}));
  }
  try { buffer = await this.effectBuffers.get(name); } catch (e) {
    if(ticket!==this.cueTicket||!this.effectsEnabled)return false;
    const played=this.chime();this.effectStatus('Effect file unavailable. '+(played?'Playing the fallback chime.':'Effects could not start.'));return played
  }
  if(ticket!==this.cueTicket||!this.effectsEnabled)return false;
  const voice=this.context.createBufferSource();voice.buffer=buffer;voice.connect(this.effects);this.effectVoices=[voice];
  voice.onended=()=>{voice.disconnect();this.effectVoices=this.effectVoices.filter(v=>v!==voice);if(ticket===this.cueTicket)this.effectStatus('Finished: '+cue.label)};
  voice.start();this.effectStatus('Playing: '+cue.label);return true;
 },
 chime(){
  if(!this.effectsEnabled||!this.context||!this.effects||this.context.state!=='running')return false;
  this.stopEffects();const c=this.context;
  [261.63,392,523.25].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.18;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+2.8);o.connect(g);g.connect(this.effects);o.onended=()=>{o.disconnect();g.disconnect();this.effectVoices=this.effectVoices.filter(v=>v!==o)};this.effectVoices.push(o);o.start(t);o.stop(t+3)});return true;
 },
 mute(){if(experience.listeningMode!=='silence')experience.lastListeningMode=experience.listeningMode;experience.listeningMode='silence';experience.sound=false;worldPrefs.sound=false;saveWorldPrefs();saveExperience();this.fade(0);this.effectsGain();this.audio?.pause();this.effectStatus('Effects stopped.');this.ui()},
 ui(){const playing=this.playing;document.querySelectorAll('[data-audio-toggle]').forEach(b=>{b.textContent=this.active?'Mute all sound':'Enable sound';b.setAttribute('aria-label',this.active?'Mute all sound':'Enable sound')});document.querySelectorAll('[data-preview-music]').forEach(b=>b.textContent=playing?'Pause music preview':'▶ Play music preview');const seconds=Math.floor(this.audio?.currentTime||0),time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');const status=document.getElementById('audio-state');if(status)status.textContent=this.error|| (playing?'Music playing · '+time+' · Celestial Overture':this.musicEnabled?'Music selected. Tap Enable sound to start playback.':this.effectsEnabled?(this.effects?'Effects ready · music is off.':(window.AudioContext||window.webkitAudioContext)?'Effects selected. Tap Play selected effect to start sound.':'Sound effects require Web Audio, which is unavailable in this browser.'):experience.sound?'Music is ready. Choose a listening mode to resume.':'All sound is off. Your volumes are remembered.');document.querySelectorAll('[data-listening-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.listeningMode===experience.listeningMode)));const test=document.getElementById('experience-test-effect');if(test)test.disabled=!this.effectsEnabled;const tag=document.getElementById('instrument-status');if(tag)tag.textContent=playing?(this.analyser?'LIVE MUSIC VISUALIZER · '+time:'Music playing · audio analysis unavailable'):'SOUNDSCAPE PREVIEW · PRESS PLAY TO LISTEN';document.querySelector('.threshold-instrument')?.setAttribute('data-live',String(playing&&!!this.analyser));document.querySelectorAll('[data-entry-sound]').forEach(b=>b.setAttribute('aria-pressed',String(experience.sound===(b.dataset.entrySound==='sound'))))}
};
function startResonator(){const svg=document.querySelector('.threshold-instrument');if(!svg)return;let last=0;const bins=new Uint8Array(128),lines=[...svg.querySelectorAll('[data-frequency]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');function draw(time){if(!svg.isConnected||svg.closest('.threshold-flight'))return;requestAnimationFrame(draw);if(time-last<33||document.hidden)return;last=time;const live=experienceAudio.playing&&!!experienceAudio.analyser,moving=thresholdMotion&&!reduce.matches;if(live)experienceAudio.analyser.getByteFrequencyData(bins);let power=0;lines.forEach((line,i)=>{const x=+line.dataset.x,y=+line.dataset.y,nx=+line.dataset.nx,ny=+line.dataset.ny,band=1+Math.floor(i/lines.length*48),energy=live?bins[band]/255:0;power+=energy;const level=live?Math.min(1,energy*1.7):experienceAudio.playing?0:.06+.04*Math.sin(time*.002+i*.5),length=moving?8+level*46:10;line.setAttribute('x2',(x+nx*length).toFixed(2));line.setAttribute('y2',(y+ny*length).toFixed(2));line.style.opacity=String(live?.5+energy*.5:.6)});svg.style.setProperty('--music-power',moving&&live?power/lines.length:.1)}requestAnimationFrame(draw)}

function clearThresholdFlight() {
 const flight = thresholdFlight;
 if (!flight) return;
 thresholdFlight = null;
 clearTimeout(flight.crossing);
 clearTimeout(flight.timeout);
 flight.overlay.remove();
 for (const element of flight.interface) element.inert = false;
 document.body.classList.remove('threshold-traveling', 'threshold-arriving');
}

function arriveThroughThreshold() {
 if (state.route !== 'threshold') return;
 experience.seen = true;
 saveExperience();
 history.pushState(null, '', '#' + thresholdReturn);
 state.route = thresholdReturn;
 closeMenu();
 render();
 window.scrollTo({ top: 0, behavior: 'instant' });
}

function finishThreshold() {
 const animated = document.body.classList.contains('threshold-arriving');
 arriveThroughThreshold();
 clearThresholdFlight();
 if (animated && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const hero = document.querySelector('.cinematic-gateway .hero-narrative');
  hero?.animate([{opacity: 0}, {opacity: 1}], {duration: 240, easing: 'ease-out'});
 }
 document.querySelector('#main h1')?.focus({preventScroll:true});
}

function beginThreshold() {
 if (thresholdFlight) return;
 if (experience.sound) experienceAudio.enable();
 if (!thresholdMotion || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) {
  finishThreshold();
  return;
 }

 const environment = document.querySelector('.threshold-environment');
 const enter = document.getElementById('threshold-enter');
 const box = enter.getBoundingClientRect();
 if (box.top < 0 || box.bottom > window.innerHeight) window.scrollTo({ top: 0, behavior: 'instant' });

 const stage = environment.querySelector('.threshold-stage');
 const bounds = stage.getBoundingClientRect();
 const x = bounds.width * portalArtwork.x / portalArtwork.width;
 const y = bounds.height * portalArtwork.y / portalArtwork.height;
 const overlay = document.createElement('section');
 overlay.className = 'threshold-flight';
 overlay.setAttribute('role', 'dialog');
 overlay.setAttribute('aria-modal', 'true');
 overlay.setAttribute('aria-label', 'Traveling through the portal');
 overlay.innerHTML = '<div class="threshold-flight-foreground" aria-hidden="true"></div><div class="threshold-flight-vortex" aria-hidden="true"><div></div></div><button type="button" id="threshold-skip-transition">Skip transition</button>';

 const foreground = overlay.querySelector('.threshold-flight-foreground');
 const vortex = overlay.querySelector('.threshold-flight-vortex');
 for (const layer of [stage, foreground]) {
  Object.assign(layer.style, {
   left: bounds.left + 'px', top: bounds.top + 'px',
   width: bounds.width + 'px', height: bounds.height + 'px',
   transformOrigin: x + 'px ' + y + 'px',
  });
 }
 Object.assign(vortex.style, { left: bounds.left + x + 'px', top: bounds.top + y + 'px' });
 thresholdSceneObserver?.disconnect();
 overlay.prepend(stage);
 document.body.append(overlay);
 const ui = document.querySelectorAll('#main, io-site-header, .footer, #experience-audio');
 for (const element of ui) element.inert = true;
 const flight = thresholdFlight = { overlay, interface: ui };
 document.body.classList.add('threshold-traveling');
 const skip = overlay.querySelector('#threshold-skip-transition');
 skip.addEventListener('click', finishThreshold);
 overlay.addEventListener('keydown', event => {
  if (event.key === 'Escape') finishThreshold();
  if (event.key === 'Tab') event.preventDefault();
 });
 skip.focus({preventScroll:true});

 const centerX = overlay.clientWidth / 2 - bounds.left - x;
 const centerY = overlay.clientHeight / 2 - bounds.top - y;
 const approach = (scale, progress) => 'translate3d(' + centerX * progress + 'px,' + centerY * progress + 'px,0) scale(' + scale + ')';
 const accelerate = {duration: 1560, easing: 'cubic-bezier(.55,.04,.76,.35)', fill: 'both'};
 stage.animate([
  {transform: approach(1, 0), opacity: 1},
  {transform: approach(3, .6), opacity: 1, offset: .75},
  {transform: approach(13, 1), opacity: 0},
 ], accelerate);
 foreground.animate([
  {transform: approach(1, 0), opacity: 1},
  {transform: approach(3, .35) + ' translateY(9%)', opacity: .85, offset: .56},
  {transform: approach(9, .8) + ' translateY(35%)', opacity: 0},
 ], {...accelerate, duration: 1230});
 const tunnel = (scale, progress) => approach(scale, progress) + ' translate(-50%, -50%)';
 vortex.animate([
  {transform: tunnel(.15, 0), opacity: 0},
  {transform: tunnel(.24, .38), opacity: 0, offset: .35},
  {transform: tunnel(.85, 1), opacity: 1, offset: .72},
  {transform: tunnel(2.5, 1), opacity: 1},
 ], {duration: 1880, easing: 'ease-in', fill: 'both'});
 vortex.firstElementChild.animate([
  {transform: 'rotate(-35deg)'}, {transform: 'rotate(105deg)'},
 ], {duration: 2500, easing: 'ease-in', fill: 'both'});

 flight.crossing = setTimeout(() => {
  document.body.classList.add('threshold-arriving');
  arriveThroughThreshold();
  overlay.animate([{opacity: 1}, {opacity: 0}], {
   delay: 80, duration: 660, easing: 'ease-in-out', fill: 'both',
  }).finished.then(() => {
   if (thresholdFlight === flight) finishThreshold();
  }, () => {});
 }, 1740);
 flight.timeout = setTimeout(finishThreshold, 2600);
}

function bindThreshold(){if(state.route!=='threshold')return;if(location.hash==='#first-visit')thresholdReturn='discover';preloadThresholdDestination();document.body.dataset.thresholdMotion=String(thresholdMotion);document.querySelectorAll('[data-base-form]').forEach(b=>b.addEventListener('click',()=>{experience.form=b.dataset.baseForm;saveExperience();document.querySelectorAll('[data-base-form]').forEach(x=>{const active=x===b;x.setAttribute('aria-pressed',String(active));x.querySelector('small').textContent=active?'Selected ✦':'Choose this form'});applyCelestialIdentity()}));document.querySelectorAll('[data-entry-sound]').forEach(b=>b.addEventListener('click',()=>{experience.sound=b.dataset.entrySound==='sound';if(experience.sound)experienceAudio.enable();else experienceAudio.mute();saveExperience();document.querySelectorAll('[data-entry-sound]').forEach(x=>x.setAttribute('aria-pressed',String(experience.sound===(x.dataset.entrySound==='sound'))))}));document.getElementById('threshold-enter').addEventListener('click',beginThreshold);
document.getElementById('threshold-begin').addEventListener('click',beginThreshold);
document.getElementById('threshold-bypass').addEventListener('click',event=>{event.preventDefault();finishThreshold()});
document.getElementById('threshold-still').addEventListener('click',e=>{thresholdMotion=!thresholdMotion;document.body.dataset.thresholdMotion=String(thresholdMotion);e.currentTarget.textContent=thresholdMotion?'Pause preview motion':'Enable preview motion';e.currentTarget.setAttribute('aria-pressed',String(!thresholdMotion))});document.querySelector('[data-preview-music]').addEventListener('click',()=>experienceAudio.playing?experienceAudio.mute():experienceAudio.chooseMode(experienceAudio.effectsEnabled?'both':'music'));sizeThresholdScene();startResonator();experienceAudio.ui()}
function applyCelestialIdentity(){document.documentElement.style.setProperty('--identity-front',`url('${identityAsset()}')`);document.documentElement.style.setProperty('--identity-seat',`url('${identityAsset('seat')}')`);document.body.dataset.celestialForm=experience.form;document.querySelectorAll('.sf-human img').forEach(img=>{img.src=identityAsset();img.dataset.identityForm=experience.form});document.querySelectorAll('.seat-avatar img').forEach(img=>{img.src=identityAsset('seat');img.dataset.identityForm=experience.form});document.querySelectorAll('.presence-avatar').forEach(el=>{el.style.backgroundImage='none';el.innerHTML=vistaSeat(universe.cosmetics);el.setAttribute('aria-label',`Your ${celestialForms[experience.form].label.toLowerCase()} celestial avatar`)});document.querySelectorAll('.u-blueprint-avatar').forEach(el=>{el.innerHTML=forgeAvatar(universe.cosmetics,true);el.dataset.identityForm=experience.form});const profile=document.querySelector('.u-visitor-preview');if(profile&&!profile.querySelector('[data-identity-personal]'))profile.insertAdjacentHTML('afterbegin',`<img data-identity-personal class="identity-profile-mark" src="${identityAsset()}" alt="Your selected celestial form">`);document.querySelectorAll('[data-identity-personal]').forEach(img=>img.src=identityAsset())}
function installExperience(){worldPrefs.sound=experience.sound;document.getElementById('arrival-sound').addEventListener('click',()=>{experience.sound=worldPrefs.sound;saveExperience();if(experience.sound)experienceAudio.enable();else experienceAudio.mute();updateSoundControl()});views.threshold=threshold;destinations.push(['threshold','The Gateway · Avatar & sound','YOUR CELESTIAL FORM']);const bindPrevious=bind;bind=function(){bindPrevious();applyCelestialIdentity();bindThreshold();document.getElementById('experience-audio').hidden=state.route==='threshold';if(state.route!=='threshold')thresholdSceneObserver?.disconnect();if(state.route==='starforge'&&!document.getElementById('sf-base-forms')){const select=document.createElement('div');select.id='sf-base-forms';select.innerHTML=`<span class="eyebrow">YOUR BASE CELESTIAL FORM</span><div>${Object.entries(celestialForms).map(([id,f])=>`<button data-change-form="${id}" aria-label="Choose ${f.label}" aria-pressed="${experience.form===id}"><img src="${f.front}" alt="" width="50" height="65"><span class="form-name-sr">${f.label}</span></button>`).join('')}</div><p>Changes your base form across your universe. Keeps your tier, colors and progress.</p>`;document.querySelector('.sf-studio-switch').after(select);select.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{experience.form=b.dataset.changeForm;saveExperience();rerender(`[data-change-form="${experience.form}"]`)}))}};
 const audio=document.createElement('details');audio.id='experience-audio';audio.innerHTML=`<summary aria-label="Sound and gateway preferences">♫</summary><div class="experience-audio-panel"><strong>The sound of your universe</strong><p id="audio-state"></p><div class="listening-modes" role="group" aria-label="Listening mode">${Object.entries(listeningModes).map(([id,label])=>`<button type="button" data-listening-mode="${id}" aria-pressed="${experience.listeningMode===id}">${label}</button>`).join('')}</div><button type="button" data-audio-toggle>Enable sound</button><label for="experience-volume">Music volume <output id="experience-volume-value"></output></label><input id="experience-volume" type="range" min="0" max="100" step="1"><label for="experience-effects-volume">Effects volume <output id="experience-effects-volume-value"></output></label><input id="experience-effects-volume" type="range" min="0" max="100" step="1"><p id="effect-state" role="status"></p><p>Original celestial music, environmental layers, travel and arrival cues, crystal selections, glimmers and Starforge sounds use the saved listening modes and volume controls.</p><a href="#threshold" id="revisit-threshold">Revisit Gateway & change form ↗</a><a href="/assets/audio/celestial-healing.mp3" target="_blank" rel="noopener">Open music in a native player ↗</a></div>`;document.querySelector(".site-footer").append(audio);
 audio.addEventListener('keydown',e=>{if(e.key==='Escape'){audio.open=false;audio.querySelector('summary').focus()}});
 audio.querySelector('[data-audio-toggle]').addEventListener('click',()=>experienceAudio.active?experienceAudio.mute():experienceAudio.enable());
 audio.querySelectorAll('[data-listening-mode]').forEach(b=>b.addEventListener('click',()=>experienceAudio.chooseMode(b.dataset.listeningMode)));
 for(const [id,key] of [['experience-volume','volume'],['experience-effects-volume','effectsVolume']]){const slider=document.getElementById(id),output=document.getElementById(id+'-value');const sync=()=>{output.textContent=slider.value+'%';slider.setAttribute('aria-valuetext',slider.value+' percent')};slider.value=Math.round(experience[key]*100);sync();slider.addEventListener('input',()=>{experience[key]=Number(slider.value)/100;sync();saveExperience();experienceAudio.fade(experience.volume);experienceAudio.effectsGain()})}
 audio.querySelector('#revisit-threshold').addEventListener('click',()=>{thresholdReturn=state.route==='threshold'?'discover':state.route;audio.open=false});document.addEventListener('visibilitychange',()=>experienceAudio.ui());window.addEventListener('hashchange',()=>{clearThresholdFlight();if(location.hash!=='#threshold')audio.open=false});experienceAudio.ui();
}
// Shared identity renderers also cover partial Starforge preview updates.
const identityForgeAvatar=forgeAvatar;
forgeAvatar=function(raw,mini=false){return identityForgeAvatar(raw,mini).replace('assets/forge-avatar-v2.webp',identityAsset())};
const identityVistaSeat=vistaSeat;
vistaSeat=function(raw){return identityVistaSeat(raw).replace('assets/soul-seat.webp',identityAsset('seat'))};
const identityHubCosmetics=applyHubCosmetics;
applyHubCosmetics=function(){identityHubCosmetics();applyCelestialIdentity()};
// Arrival effects use the independent effects bus; they never require music playback.
playArrivalTone=function(){if(!experienceAudio.effectsEnabled)return;playSoundCue('arrival')};

function playSoundCue(name){if(!experienceAudio.effectsEnabled)return Promise.resolve(false);return experienceAudio.enable().then(ok=>ok?experienceAudio.playCue(name):false)}
