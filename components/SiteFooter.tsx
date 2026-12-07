import NativeAudioControls from "@/components/NativeAudioControls";
import Link from 'next/link';
import NativeRouteLink from '@/components/NativeRouteLink';

export default function SiteFooter(){
 return <footer className="site-footer">
  <Link className="site-footer-brand" href="/#discover">INNER ORBIT <span aria-hidden="true">✧</span></Link>
  <span className="site-footer-mission">Know yourself with care. Carry care outward.</span>
  <nav aria-label="Explore destinations">
   <Link href="/#home">Soul Hub</Link>
   <Link href="/#directory">Destinations</Link>
   <Link href="/#blueprint">Blueprint</Link>
   <Link href="/#journey">Journey</Link>
   <Link href="/philosophy">Our Philosophy</Link>
   <Link href="/journal">Celestial Journal</Link>
   <NativeRouteLink href="/library">Celestial Library</NativeRouteLink>
   <Link href="/tarot">Tarot Chamber</Link>
   <details className="site-footer-more">
    <summary>More</summary>
    <div className="site-footer-more-menu">
     <Link href="/#connections">Connections</Link>
     <NativeRouteLink href="/alchemy">Inner Alchemy</NativeRouteLink>
     <NativeRouteLink href="/comparison">Feature comparison</NativeRouteLink>
     <Link href="/#guides">Spirit Guides</Link>
     <Link href="/#rewards">Stardust & Access</Link>
     <Link href="/sponsors">Our Sponsors</Link>
     <Link href="/supporters">Support Inner Orbit</Link>
    </div>
   </details>
  </nav>
  <NativeAudioControls />
 </footer>;
}