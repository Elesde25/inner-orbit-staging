"use client";

import { useState } from "react";

const presets = [25, 50, 75, 100, 250, 500];

function centsFromInput(value: string) {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return 0;
  const cents = Math.round(Number(trimmed) * 100);
  return Number.isSafeInteger(cents) ? cents : 0;
}

export default function DonationPreview() {
  const [choice, setChoice] = useState<number | "custom">(25);
  const [custom, setCustom] = useState("");
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<{ amount: number; name: string } | null>(null);
  const amount = choice === "custom" ? centsFromInput(custom) : choice * 100;
  const showName = amount >= 10000;

  return (
    <>
      <div className="support-layout">
        <form className="support-panel support-form" onSubmit={event => {
          event.preventDefault();
          if (amount > 0) setPreview({ amount, name: showName ? name.trim() : "" });
        }}>
          <fieldset>
            <legend>Choose a donation</legend>
            <div className="donation-options">
              {[...presets, "custom" as const].map(option => (
                <label key={option}>
                  <input type="radio" name="donation" checked={choice === option} onChange={() => {
                    setChoice(option);
                    setPreview(null);
                  }} />
                  <span>{option === "custom" ? "Custom amount" : `$${option}`}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {choice === "custom" && (
            <label className="donation-field">
              Amount in USD
              <input required inputMode="decimal" placeholder="10.00" value={custom} onChange={event => {
                setCustom(event.target.value);
                setPreview(null);
              }} />
            </label>
          )}
          {showName && (
            <label className="donation-field">
              Name for the Wall of Supporters (optional)
              <input value={name} maxLength={40} onChange={event => {
                setName(event.target.value);
                setPreview(null);
              }} />
            </label>
          )}
          <p>Online donations are currently closed.</p>
          <button className="donation-submit" disabled={amount <= 0}>See recognition</button>
          {preview && <p role="status">
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(preview.amount / 100)} contribution.
            {preview.amount >= 1000 && " This amount qualifies for the premium avatar frame."}
          </p>}
        </form>
        <section className="support-panel donation-benefits" aria-labelledby="benefits-title">
          <img src="/assets/commons/commons-frame-astral-bloom.webp" width="120" height="120" alt="" />
          <h2 id="benefits-title">Supporter benefits</h2>
          <p><strong>$10 or more</strong> unlocks the premium avatar frame.</p>
          <p><strong>$100 or more</strong> also earns a place for your chosen name on the Wall of Supporters.</p>
        </section>
      </div>
      <section id="wall-of-supporters" className="support-panel support-wall" aria-labelledby="wall-title">
        <h2 id="wall-title">Wall of Supporters</h2>
        <p>This wall recognizes supporters who choose to share their name.</p>
        {preview?.name && (
          <ul className="support-wall-list" aria-label="Example of your wall entry">
            <li><span aria-hidden="true">✧</span> {preview.name} <small>Example entry</small></li>
          </ul>
        )}
      </section>
    </>
  );
}
