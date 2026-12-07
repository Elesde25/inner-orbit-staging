// Omit private payloads before Vite emits client chunks and imported media.
const unavailablePage = "import { notFound } from 'next/navigation'; export default function Page() { notFound(); }";

const excluded = new Map([
  ['/app/business-review/page.tsx', unavailablePage],
  ['/app/garden-of-wonder/page.tsx', unavailablePage],
  ['/app/guides-featured-preview/page.tsx', unavailablePage],
  ['/app/guides-profile-draft-preview/page.tsx', unavailablePage],
  ['/app/business-review/[file]/route.ts', 'export function GET() { return new Response(null, { status: 404 }); }'],
  ['/components/celestial-library/data/wonder.ts', 'export const wonderBooks = []; export const WONDER_LANTERN_WHISPERS = []; export const wonderCompanions = {};'],
  ['/components/celestial-library/data/wonderNarration.json', '{}'],
]);

export function businessPublicBuild() {
  return {
    name: 'inner-orbit-business-public-build',
    apply: 'build',
    enforce: 'pre',
    load(id) {
      for (const [file, contents] of excluded) {
        if (id.endsWith(file)) return contents;
      }
      return null;
    },
  };
}
