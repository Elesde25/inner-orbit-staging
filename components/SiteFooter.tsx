import NativeRouteLink from '@/components/NativeRouteLink';

export default function SiteFooter(){
 return <footer className="site-footer">
  <a className="site-footer-brand" href="/#home">INNER ORBIT <span aria-hidden="true">✧</span></a>
  <span className="site-footer-mission">Ignite your spark, illuminate the world.</span>
  <nav aria-label="Explore destinations">
   <a href="/#home">Soul Hub</a>
   <a href="/#directory">Destinations</a>
   <a href="/#blueprint">Blueprint</a>
   <a href="/#journey">Journey</a>
   <a href="/philosophy">Our Philosophy</a>
   <a href="/journal">Celestial Journal</a>
   <NativeRouteLink href="/library">Celestial Library</NativeRouteLink>
   </nav><details className="site-footer-more" name="footer-panel">
    <summary>More</summary>
    <div className="site-footer-more-menu">
     <a href="/#connections">Connections</a>
     <NativeRouteLink href="/alchemy">Inner Alchemy</NativeRouteLink>
     <NativeRouteLink href="/comparison">Feature comparison</NativeRouteLink>
     <a href="/#guides">Spirit Guides</a>
     <a href="/#rewards">Stardust &amp; Access</a>
     <a href="/#supporters">Our Supporters</a>
    </div>
   </details>
 </footer>;
}
