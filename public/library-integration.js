'use strict';
function installNativeDestinations(){
 const appBase=location.protocol==='file:'||location.hostname==='127.0.0.1'&&location.port==='4198'?'http://127.0.0.1:4199':'';
 const tarotUrl=`${appBase}/tarot`;
 const tarotIcon='<img src="assets/destinations-v22/tarot.webp" alt="" loading="lazy">';
 const libraryUrl=`${appBase}/library`;
 const alchemyUrl=`${appBase}/alchemy`;
 document.querySelectorAll('a[href^="/library"],a[href^="/alchemy"],a[href^="/journal"],a[href^="/comparison"],a[href^="/philosophy"],a[href^="/tarot"]').forEach(a=>a.href=`${appBase}${a.getAttribute('href')}`);
 destinations.push(['library','Celestial Library','LIBRARY']);
 destinations.push(['tarot','Tarot Chamber','TAROT & REFLECTION',tarotUrl]);
 gatewayRealms.push('library','tarot');
 realms.push({id:'library',symbol:'▤',title:'Celestial Library',sub:'LIBRARY',description:'Four celestial archives',copy:'Explore books and Living Pages. Save reading progress, highlights and notes to your account.',action:'Enter the Celestial Library',x:88,y:100,color:'gold'});
 realms.push({id:'tarot',symbol:'✦',title:'Tarot Chamber',sub:'TAROT',description:'Read the cards and reflect',copy:'Draw a spread with one of six decks, explore all 78 cards, and keep your reflections in a private journal.',action:'Enter the Tarot Chamber',x:62,y:108,color:'violet',href:tarotUrl});
 const previousPurpose=realmPurpose;realmPurpose=function(id){return id==='library'?{label:'LIBRARY',copy:'Read, explore and keep your own Inner Ledger.'}:id==='tarot'?{label:'Tarot & Reflection',copy:'Read the cards and reflect.'}:previousPurpose(id)};
 const previousIcon=destinationIcon;destinationIcon=function(id){return id==='library'?'<span class="destination-icon" aria-hidden="true"><img src="library-assets/images/book-previews/tao-te-ching.webp" alt="" loading="lazy"></span>':id==='tarot'?`<span class="destination-icon" aria-hidden="true">${tarotIcon}</span>`:previousIcon(id)};
 const previousObject=celestialObject;celestialObject=function(id,extra=''){return id==='library'?`<span class="library-celestial-object ${extra}" aria-hidden="true"><img src="library-assets/images/book-previews/tao-te-ching.webp" alt="" loading="lazy"></span>`:id==='tarot'?`<span class="library-celestial-object tarot-celestial-object ${extra}" aria-hidden="true">${tarotIcon}</span>`:previousObject(id,extra)};
 views.library=()=>{location.replace(libraryUrl);return '<p>Entering the Celestial Library…</p>'};views['realm-library']=views.library;
 views.tarot=()=>{location.replace(tarotUrl);return '<p>Entering the Tarot Chamber…</p>'};views['realm-tarot']=views.tarot;
 views.alchemy=()=>{location.replace(alchemyUrl);return '<p>Entering Inner Alchemy…</p>'};
 destinations.find(d=>d[0]==='alchemy')[2]='THE ALCHEMICAL LABORATORY';
 document.addEventListener('click',e=>{const a=e.target.closest('a[href="#library"],a[href="#alchemy"]');if(a){e.preventDefault();location.href=a.getAttribute('href')==='#library'?libraryUrl:alchemyUrl;return}const route=e.target.closest('a[href^="/library"],a[href^="/alchemy"],a[href^="/journal"],a[href^="/comparison"],a[href^="/philosophy"],a[href^="/tarot"]');if(appBase&&route){e.preventDefault();location.href=new URL(route.getAttribute('href'),appBase).href}});
}
