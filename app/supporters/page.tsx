import type { Metadata } from "next";
import DonationPreview from "./DonationPreview";
import "./support.css";

export const metadata: Metadata = {
  title: "Support Inner Orbit",
  description: "Choose a contribution and see how Inner Orbit recognizes its supporters.",
};

export default function SupportersPage() {
  return (
    <main className="support-page">
      <header className="support-hero">
        <h1>Support <em>Inner Orbit</em></h1>
        <p>Help keep tools for self-discovery, reading, and reflection accessible.</p>
      </header>
      <div className="support-wrap">
        <DonationPreview />
        <p className="support-crosslink"><a href="/sponsors">Meet our sponsors</a></p>
      </div>
    </main>
  );
}
