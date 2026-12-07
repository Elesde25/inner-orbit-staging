import type { Metadata } from "next";
import "../supporters/support.css";

export const metadata: Metadata = {
  title: "Our Sponsors",
  description: "Official sponsorships and community support for Inner Orbit.",
};

type Sponsor = { name: string; href: string; logo: string; description?: string };
const featuredSponsors: Sponsor[] = [];
const additionalSponsors: Sponsor[] = [];

export default function SponsorsPage() {
  return (
    <main className="support-page">
      <header className="support-hero">
        <h1>Our <em>Sponsors</em></h1>
        <p>Sponsorship helps Inner Orbit make space for curiosity, reflection, and connection.</p>
      </header>

      <div className="support-wrap">
        {[featuredSponsors, additionalSponsors].map((sponsors, index) => sponsors.length > 0 && (
          <ul key={index} className={index === 0 ? "sponsor-grid sponsor-featured" : "sponsor-grid"}>
            {sponsors.map(sponsor => (
              <li key={sponsor.name} className="support-panel sponsor-card">
                <a href={sponsor.href} rel="sponsored">
                  <img src={sponsor.logo} alt="" width="180" height="72" />
                  <strong>{sponsor.name}</strong>
                </a>
                <small>Paid sponsorship</small>
                {sponsor.description && <p>{sponsor.description}</p>}
              </li>
            ))}
          </ul>
        ))}
        {featuredSponsors.length + additionalSponsors.length === 0 && (
          <p className="support-empty">There are no official sponsors listed.</p>
        )}
        <p className="support-crosslink"><a href="/supporters">See the Wall of Supporters</a></p>
      </div>
    </main>
  );
}
