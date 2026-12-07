/// <reference types="vite/client" />
import { BUSINESS_REVIEW } from '../../../lib/business-review-only';

const textFiles=import.meta.glob('../../../preview/*.{html,js,css}',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
const graphics=import.meta.glob('../../../preview/*.{png,webp,svg}',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const ownerPath='commons-owner-review.html';
const forum='io-commons-forum.html';
const marker='<script src="io-commons-forum-demo.js"></script>';
const ownerArea=/<!-- OWNER REVIEW START -->[\s\S]*?<!-- OWNER REVIEW END -->/;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
export async function GET(req:Request,{params}:{params:Promise<{file:string}>}) {
  if(!BUSINESS_REVIEW)return new Response(null,{status:404});
  const {file}=await params;
  if(!/^[a-z0-9.-]+$/.test(file))return new Response(null,{status:404});
  const owner=file===ownerPath;
  const key='../../../preview/'+(owner?forum:file);
  const src=graphics[key];
  if(src){
    if(src.startsWith('data:')){
      const [info,data]=src.split(',',2);
      const type=info.slice(5).split(';')[0];
      return new Response(info.endsWith(';base64')?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):decodeURIComponent(data),{headers:{...headers,'Content-Type':type}});
    }
    return Response.redirect(new URL(src,req.url),302);
  }
  let payload=textFiles[key];
  if(typeof payload!=='string')return new Response(null,{status:404});
  const ext=file.split('.').at(-1);
  if(ext==='html'){
    if(key.endsWith('/'+forum)){
      if(!owner)payload=payload.replace(ownerArea,'');
      payload=payload.replace(marker,'<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;'+(owner?'window.__IO_COMMONS_OWNER_REVIEW__ = true;':'')+'</script>'+marker);
    }else if(['io-002-033-collectible-avatar-picker.html','io-milestone-share-cards.html'].includes(file)){
      payload=payload.replace('<script>','<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;</script><script>');
    }
    payload=payload.replace(/<body([^>]*)>/i,'<body$1><p style="margin:0;padding:12px;text-align:center;background:#291736;color:#ffdc9f"><a href="/business-review" style="color:inherit">Explore Inner Orbit</a></p>');
  }
  const mime=ext==='html'?'text/html':ext==='js'?'text/javascript':'text/css';
  return new Response(payload,{headers:{...headers,'Content-Type':mime+'; charset=utf-8'}});
}
