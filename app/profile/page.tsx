import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/**
 * `/profile` has no standalone index; public profiles live at `/profile/[slug]`.
 * Send bare visits to the Soul Hub instead of a bare 404.
 */
export default function ProfileIndexPage() {
  redirect('/#home');
}
