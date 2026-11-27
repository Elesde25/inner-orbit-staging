'use strict';
function installNativeLibrary(){
 const appBase=location.protocol==='file:'||location.hostname==='127.0.0.1'&&location.port==='4198'?'http://127.0.0.1:4199':'';
 const libraryUrl=`${appBase}/library`;
 const alchemyUrl=`${appBase}/alchemy`;
 document.querySelectorAll('a[href^="/library"],a[href^="/alchemy"],a[href^="/journal"],a[href^="/comparison"],a[href^="/philosophy"]').forEach(a=>a.href=`${appBase}${a.getAttribute('href')}`);
 destinations.push(['library','Celestial Library','LIBRARY']);
 gatewayRealms.push('library');
 realms.push({id:'library',symbol:'▤',title:'Celestial Library',sub:'LIBRARY',description:'Four realms of wisdom and wonder',copy:'Explore books, Living Pages and interpretation layers. Save reading progress, highlights and notes to your account.',action:'Enter the Celestial Library',x:88,y:100,color:'gold'});
 const previousPurpose=realmPurpose;realmPurpose=function(id){return id==='library'?{label:'LIBRARY',copy:'Read, explore and keep your own Inner Ledger.'}:previousPurpose(id)};
 const previousIcon=destinationIcon;destinationIcon=function(id){return id==='library'?'<span class="destination-icon" aria-hidden="true"><img src="library-assets/images/book-previews/tao-te-ching.webp" alt="" loading="lazy"></span>':previousIcon(id)};
 const previousObject=celestialObject;celestialObject=function(id,extra=''){return id==='library'?`<span class="library-celestial-object ${extra}" aria-hidden="true"><img src="library-assets/images/book-previews/tao-te-ching.webp" alt="" loading="lazy"></span>`:previousObject(id,extra)};
 views.library=()=>{location.replace(libraryUrl);return '<p>Entering the Celestial Library…</p>'};views['realm-library']=views.library;
 views.alchemy=()=>{location.replace(alchemyUrl);return '<p>Entering Inner Alchemy…</p>'};views['realm-alchemy']=views.alchemy;
 destinations.find(d=>d[0]==='alchemy')[2]='THE ALCHEMICAL LABORATORY';
 document.addEventListener('click',e=>{const a=e.target.closest('a[href="#library"],a[href="#alchemy"],a[href="#realm-alchemy"]');if(a){e.preventDefault();location.href=a.getAttribute('href')==='#library'?libraryUrl:alchemyUrl;return}const route=e.target.closest('a[href^="/library"],a[href^="/alchemy"],a[href^="/journal"],a[href^="/comparison"],a[href^="/philosophy"]');if(appBase&&route){e.preventDefault();location.href=new URL(route.getAttribute('href'),appBase).href}});
 const ledger=document.createElement('a');ledger.href=`${libraryUrl}?ledger=1`;ledger.textContent='▤ Inner Ledger';ledger.className='global-ledger-link';document.body.append(ledger);
}
