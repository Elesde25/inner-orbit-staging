/// <reference types="vite/client" />
import html from '../../public/observatory/index.html?raw';

export function GET() {
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
