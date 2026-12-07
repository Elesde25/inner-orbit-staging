import ProfileAccess from './ProfileAccess';
import './profile-settings.css';

export const metadata = { title: 'Profile & sharing settings', robots: { index:false, follow:false } };
export default function Page() {
  return <main id="main" className="profile-settings-page">
      <div><header><span>YOUR CELESTIAL IDENTITY</span><h1>Profile &amp; sharing settings</h1></header><ProfileAccess/></div>
    </main>;
}
