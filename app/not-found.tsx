import Link from "next/link";

export default function NotFound() {
  return (
    <main className="orbit-not-found">
      <img src="/assets/favicon.svg" width="68" height="68" alt="Inner Orbit" />
      <h1>Page not found</h1>
      <p>This address may have changed. Return home or browse the available destinations.</p>
      <nav aria-label="Where to go next">
        <Link href="/">Return home</Link>
        <Link href="/#directory">Browse destinations</Link>
      </nav>
    </main>
  );
}
