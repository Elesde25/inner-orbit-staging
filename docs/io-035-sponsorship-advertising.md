# IO-035 — Sponsorship and Advertising

Updated November 27, 2026. Status: proposal for owner review; milestone remains unchecked.

## Current state

The `#supporters` destination is a demonstration. It says no sponsor or commercial partnership is represented. Journal and Library contain no sponsor placements. No sponsor revenue or visitor-level advertising data is collected. IO-033's sponsor-funded entitlement source is a closed ledger foundation, not a live campaign.

## Proposed product boundary

- Use a short, clearly labeled acknowledgment in a reserved Journal index area and a Library landing area. Keep it outside article text, book pages, search results, annotations, the chart, and reading or reflection flows.
- Label each paid placement **Advertisement** or **Paid sponsorship** beside the sponsor name and link. Do not rely on a logo, color, or a global disclosure alone. If a paid destination has its own page, repeat the disclosure there. [FTC native advertising guidance](https://www.ftc.gov/business-guidance/resources/native-advertising-guide-businesses).
- Keep sponsor records separate from article ordering, Library catalog ordering, astrology calculations, interpretations, recommendations, and moderation. A commercial contract cannot alter those outputs.
- Do not load third-party pixels, scripts, or fonts in placements. Do not disclose birth details, chart data, journal entries, book activity, account IDs, or individual behavior to sponsors. External sponsor links need an explicit destination and safe link attributes.
- Start with one manually reviewed, fixed placement per surface. No interstitials, autoplay, animation, behavioral targeting, or insertion into personal exploration.
- Use first-party aggregate reporting only. Define recognized sponsor revenue, eligible visits, and sessions for the same period before publishing revenue-per-visitor or revenue-per-session figures. Do not infer revenue from impressions or display a performance claim without actual receipts and approved denominators.

## Owner decisions before implementation

Business development must approve eligible and excluded sponsor categories, individual sponsors, contract and disclosure wording, placement location, link policy, editorial independence terms, campaign dates, and whether any sponsor-funded access is included. Privacy review must approve the analytics method, retention, and consent requirements. Finance must approve recognized-revenue accounting and metric definitions. Until these decisions exist, keep placement inventory empty and report revenue as not measured, not zero performance.

## Release checks

Verify labels at desktop and mobile sizes, with keyboard and screen reader. Check sponsor links and disclosures on every entry point. Confirm no chart, Journal, or Library personal data reaches sponsor code or endpoints. Compare editorial ordering and interpretations with the campaign disabled and enabled. Reconcile aggregate revenue figures to actual receipts. Obtain owner acceptance before any live placement.

Next: collect owner decisions in [`APPROVALS_NEEDED.md`](APPROVALS_NEEDED.md), then build an empty-by-default placement registry and review it in Journal and Library. IO-035 remains unchecked.
