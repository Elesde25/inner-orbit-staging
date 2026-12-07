import LibraryAgePreference from './LibraryAgePreference';
import '../library/library.css';

export const metadata = { title: 'Account settings', robots: { index: false, follow: false } };

export default function AccountSettingsPage() {
  return <main id="main" className="library-age-screen">
    <section className="library-age-card" aria-labelledby="account-settings-title">
      <p className="library-age-kicker">Inner Orbit</p>
      <h1 id="account-settings-title">Account settings</h1>
      <LibraryAgePreference />
    </section>
  </main>;
}
