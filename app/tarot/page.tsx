import type { Metadata } from "next";
import TarotClient from "./TarotClient";
import markup from "./chamber.html?raw";
import "./tarot.css";

export const metadata: Metadata = {
  title: "Tarot Chamber · Inner Orbit",
  description: "Explore six tarot decks, read a spread, and keep private reflections in your browser.",
};

export default function TarotPage() {
  return (
    <>
      <link rel="stylesheet" href="/celestial-stairway.css?v=1" precedence="default" />
      <TarotClient markup={markup} />
    </>
  );
}
