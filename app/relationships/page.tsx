import Script from 'next/script';
import Relationships from './Relationships';
import './relationships.css';

export const metadata = {
  title: 'Relationships · Chart Compatibility',
  description: 'Compare two calculated birth charts and explore the ease, friction, and intensity between them.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <main id="main" className="relation-page">
    <Script src="/birth-city.js?v=relationships-1" strategy="afterInteractive"/>
    <header className="relation-intro">
      <span className="relation-kicker">INNER ORBIT · RELATIONSHIPS</span>
      <h1>When two skies <em>meet.</em></h1>
      <p>Compare two birth charts to see where things may come easily, where you might rub each other the wrong way, and what’s worth talking about.</p>
    </header>
    <Relationships/>
  </main>;
}
