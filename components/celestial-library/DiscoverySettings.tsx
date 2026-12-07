'use client';
import { useState, type FormEvent } from 'react';

type Profile={slug:string;displayName:string|null;avatarForm:'feminine'|'masculine'|'androgynous'|null};
type DiscoveryResponse={error?:string;profiles:Profile[]};

export default function DiscoverySettings(){
 const [query,setQuery]=useState(''),[profiles,setProfiles]=useState<Profile[]>([]),[status,setStatus]=useState('Search profiles that opted in, or browse up to 20.');
 async function search(event:FormEvent){event.preventDefault();setStatus('Searching profiles…');setProfiles([]);try{const term=query.trim(),url=term?`/api/orbit/discover?query=${encodeURIComponent(term)}`:'/api/orbit/discover',response=await fetch(url,{cache:'no-store'}),data=await response.json() as DiscoveryResponse;if(!response.ok)throw Error(data.error||'Profile discovery is unavailable.');setProfiles(data.profiles);setStatus(data.profiles.length?`${data.profiles.length} profiles found.`:'No profiles found. Try another name.')}catch(error){setStatus((error as Error).message)}}
 return <section className="mt-5 border-t border-white/10 pt-4"><h3>Discover celestial profiles</h3><p>Only people who enabled discovery appear. Blocked users and active connections stay hidden.</p><form onSubmit={search} className="flex flex-wrap gap-2"><label className="sr-only" htmlFor="profile-discovery-query">Search discoverable profiles</label><input id="profile-discovery-query" maxLength={60} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by public name"/><button type="submit">{query.trim()?'Search':'Browse profiles'}</button></form><p role="status" aria-live="polite">{status}</p>{profiles.length>0&&<ul className="mt-3 space-y-2">{profiles.map(profile=><li key={profile.slug}><a className="block rounded-lg border border-white/10 bg-white/5 p-3 hover:border-[#e8c476]/50" href={`/profile/${profile.slug}`}><strong>{profile.displayName||'A celestial traveler'}</strong>{profile.avatarForm&&<span className="ml-2 text-sm text-[#bfb292]">{profile.avatarForm} form</span>}</a></li>)}</ul>}</section>;
}
