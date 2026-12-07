'use client';

import PublicProfileSettings from '../../components/celestial-library/PublicProfileSettings';
import { JournalProvider, useChartAccount } from '../../observatory/src/components/Journal';

function Access() {
  const { user, openChartSignIn } = useChartAccount();
  return user
    ? <PublicProfileSettings key={user.id} busy={false} openByDefault/>
    : <section className="profile-settings-signin"><p>Sign in to manage what other people can see and how you connect with them.</p><button type="button" onClick={()=>openChartSignIn()}>Sign in to manage settings</button></section>;
}

export default function ProfileAccess() {
  return <JournalProvider authPurpose="profile"><Access/></JournalProvider>;
}
