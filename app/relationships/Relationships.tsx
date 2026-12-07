'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { computeChart, SIGNS, validateChartInput, type ChartData, type ChartInput } from '../../observatory/src/lib/astro';
import { CITIES, searchCities } from '../../observatory/src/lib/cities';
import { loadAccountCharts, setPrimaryAccountChart } from '../../observatory/src/lib/account-charts';
import type { SavedChart } from '../../observatory/src/lib/collections';
import { compareCharts, ORB, type Tone } from './model';

type Place = { id: string; label: string; lat: number; lon: number; zone: string | null; offset?: number };
type Person = { name: string; date: string; time: string; known: boolean; place: Place | null };
const blank = (): Person => ({ name:'', date:'', time:'', known:true, place:null });
const cityPlace = (c: typeof CITIES[number]): Place => ({id:c.id,label:c.country ? `${c.name}, ${c.country}` : c.name,lat:c.lat,lon:c.lon,zone:c.tz});
const fromSaved = (saved: SavedChart): Person => ({
  name:saved.input.name, date:saved.input.date, time:saved.input.time, known:saved.input.timeKnown,
  place:{id:saved.input.placeId,label:saved.placeLabel || CITIES.find(c=>c.id===saved.input.placeId)?.name || 'Saved birth location',
    lat:saved.input.lat,lon:saved.input.lon,zone:saved.input.tz,offset:saved.input.tzOffset},
});
const civilDate = () => new Date().toISOString().slice(0,10);

function BirthCity({ id, place, onPlace }: {id:string;place:Place|null;onPlace:(place:Place|null)=>void}) {
  const [query,setQuery]=useState(place?.label ?? '');
  const [options,setOptions]=useState<Place[]>([]);
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(-1);
  useEffect(()=>{
    if (!open || place || query.trim().length<2) return;
    let current=true;
    const offline=searchCities(query).map(cityPlace);
    const timer=window.setTimeout(()=>{
      const lookup=(window as Window & {searchBirthCities?:(query:string)=>Promise<(Place & {zone:string})[]>}).searchBirthCities;
      if (lookup) void lookup(query).then(matches=>{if(current && matches.length)setOptions(matches)}).catch(()=>{});
    },170);
    // Keep the local gazetteer usable even before the extended city index loads.
    const local=window.setTimeout(()=>{if(current)setOptions(offline)},0);
    return ()=>{current=false;clearTimeout(timer);clearTimeout(local)};
  },[query,open,place]);
  const choose=(p:Place)=>{onPlace(p);setQuery(p.label);setOpen(false);setActive(-1)};
  const expanded=open&&!place&&query.trim().length>=2&&options.length>0;
  return <div className="relation-city">
    <label htmlFor={id}>Birth city</label>
    <input id={id} role="combobox" value={place?.label ?? query} aria-autocomplete="list" aria-expanded={expanded}
      aria-controls={expanded ? id+'-list' : undefined} aria-activedescendant={expanded && active>=0 && options[active] ? id+'-city-'+active : undefined}
      placeholder="Start typing a city" autoComplete="off" spellCheck={false}
      onChange={e=>{setQuery(e.target.value);setOptions([]);onPlace(null);setOpen(true);setActive(-1)}}
      onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)}
      onKeyDown={e=>{
        if(e.key==='Escape')setOpen(false);
        if(!expanded)return;
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setActive(i=>(i+(e.key==='ArrowDown'?1:i<0?0:options.length-1))%options.length)}
        if(e.key==='Enter'&&options[active]){e.preventDefault();choose(options[active])}
      }}/>
    {expanded&&<div role="listbox" id={id+'-list'} className="relation-city-list" aria-label="Matching birth cities">
      {options.map((option,i)=><button key={option.id} type="button" id={id+'-city-'+i} tabIndex={-1} role="option" aria-selected={i===active}
        onMouseDown={e=>e.preventDefault()} onClick={()=>choose(option)}>{option.label}</button>)}
    </div>}
    <small>{place ? (place.zone?.replaceAll('_',' ') ?? 'Saved manual UTC offset') : 'Choose a city from the suggestions.'}</small>
  </div>;
}
function PersonFields({ id, title, data, onChange, revision }: {id:string;title:string;data:Person;onChange:(p:Person)=>void;revision:number}) {
  return <fieldset className="relation-panel">
    <legend>{title}</legend>
    <label htmlFor={id+'-name'}>Name <span>(optional)</span></label>
    <input id={id+'-name'} maxLength={40} autoComplete="off" value={data.name} onChange={e=>onChange({...data,name:e.target.value})}/>
    <div className="relation-time-grid">
      <div><label htmlFor={id+'-date'}>Birth date</label><input id={id+'-date'} type="date" required min="1800-01-01" max={civilDate()} value={data.date} onChange={e=>onChange({...data,date:e.target.value})}/></div>
      <div><label htmlFor={id+'-time'}>Birth time</label><input id={id+'-time'} type="time" required={data.known} disabled={!data.known} value={data.known?data.time:''} onChange={e=>onChange({...data,time:e.target.value})}/></div>
    </div>
    <label className="relation-check"><input type="checkbox" checked={!data.known} onChange={e=>onChange({...data,known:!e.target.checked})}/> I don’t know the birth time</label>
    <BirthCity key={revision} id={id+'-city'} place={data.place} onPlace={place=>onChange({...data,place})}/>
  </fieldset>;
}
function cast(p:Person, label:string):ChartData {
  if(!p.place)throw new Error(`${label}: choose a birth city from the suggestions.`);
  if(p.date>civilDate())throw new Error(`${label}: enter a birth date that isn’t in the future.`);
  const input:ChartInput={name:p.name.trim()||label,date:p.date,time:p.known?p.time:'12:00',timeKnown:p.known,placeId:p.place.id,
    lat:p.place.lat,lon:p.place.lon,tz:p.place.zone,tzOffset:p.place.offset ?? 0};
  const problem=validateChartInput(input);
  if(problem)throw new Error(`${label}: ${problem}`);
  return computeChart(input);
}
const tones: {id:Tone;title:string;description:string;symbol:string}[]=[
  {id:'ease',title:'What comes easily',description:'Trines and sextiles: patterns that may feel natural or offer room to grow together.',symbol:'✧'},
  {id:'friction',title:'Where you may clash',description:'Squares and oppositions: differences that may need a conversation or a compromise.',symbol:'◇'},
  {id:'mixed',title:'Where things intensify',description:'Conjunctions: shared emphasis that can feel familiar, strong, or overwhelming.',symbol:'☉'},
];
function Snapshot({chart}:{chart:ChartData}){
  const lines=chart.planets.filter(p=>['sun','moon','mercury','venus','mars'].includes(p.id)&& (chart.timeKnown || (p.id!=='moon'&&!p.signUncertain)));
  return <article className="relation-summary"><h3>{chart.name}</h3>
    <dl>{lines.map(p=><div key={p.id}><dt>{p.name}</dt><dd>{SIGNS[p.sign].name} · {p.degText}</dd></div>)}
    {chart.timeKnown&&<div><dt>Rising</dt><dd>{SIGNS[Math.floor(chart.ascLon/30)].name}</dd></div>}</dl>
    {chart.timeNotes.map(note=><small key={note}>{note}</small>)}
  </article>;
}
export default function Relationships(){
  const [first,setFirst]=useState(blank),[second,setSecond]=useState(blank);
  const [revisions,bump]=useState([0,0]);
  const [consent,setConsent]=useState(false),[error,setError]=useState('');
  const [account,setAccount]=useState<{id:string;items:SavedChart[]}|null>(null);
  const [picked,select]=useState(''),[info,setInfo]=useState(''),[saving,setSaving]=useState(false);
  const [result,setResult]=useState<{first:ChartData;second:ChartData;aspects:ReturnType<typeof compareCharts>}|null>(null);
  const owner=useRef<string|null>(null), edited=useRef(false),heading=useRef<HTMLHeadingElement>(null);
  const fill=(item:SavedChart)=>{setFirst(fromSaved(item));bump(r=>[r[0]+1,r[1]]);select(item.id);setResult(null)};
  useEffect(()=>{
    let disposed=false, latest=0;
    const refresh=async ()=>{
      const request=++latest;
      try {
        const response=await fetch('/api/orbit/session',{credentials:'same-origin',cache:'no-store'});
        if(!response.ok)throw new Error('Account unavailable');
        const {user}=await response.json() as {user?:{id?:unknown}|null};
        if(disposed||request!==latest)return;
        const id=typeof user?.id==='string'?user.id:null;
        if(id===owner.current)return;
        if(owner.current){setFirst(blank());setSecond(blank());setConsent(false);setResult(null);setInfo('');setError('');select('');bump(r=>r.map(i=>i+1));edited.current=false;}
        owner.current=id;setAccount(null);
        if(!id)return;
        const items=(await loadAccountCharts(id)).filter(x=>!x.demo);
        if(disposed||request!==latest||owner.current!==id)return;
        setAccount({id,items});
        const primary=items.find(x=>x.isSelf)??(items.length===1?items[0]:undefined);
        if(primary&&!edited.current){fill(primary);setInfo(primary.isSelf?'Your saved chart is filled in.':'Your only saved chart is filled in. Check that it’s yours.');}
      }catch{if(!disposed&&request===latest){if(owner.current){setFirst(blank());setSecond(blank());setConsent(false);setResult(null);select('');bump(r=>r.map(i=>i+1));}owner.current=null;setAccount(null);setInfo('Saved charts couldn’t be loaded. You can still enter both charts here.');}}
    };
    const visible=()=>{if(document.visibilityState==='visible')void refresh()};
    void refresh();document.addEventListener('visibilitychange',visible);
    return ()=>{disposed=true;document.removeEventListener('visibilitychange',visible)};
  },[]);
  useEffect(()=>{if(result)heading.current?.focus()},[result]);
  const savePrimary=async ()=>{
    if(!account||!picked)return;
    const {id}=account;setSaving(true);
    try{const outcome=await setPrimaryAccountChart(id,picked);if(owner.current===id){setAccount({id,items:outcome.items.filter(i=>!i.demo)});setInfo('This chart will fill in automatically next time.');}}
    catch{if(owner.current===id)setInfo('Couldn’t save your choice. You can still compare these charts.');}
    finally{setSaving(false)}
  };
  const compare=(event:FormEvent)=>{
    event.preventDefault();setResult(null);setError('');
    if(!consent){setError('Confirm you have permission to use the other person’s birth details.');return;}
    try{const a=cast(first,'You'),b=cast(second,'Other person');setResult({first:a,second:b,aspects:compareCharts(a,b)});}
    catch(error){setError(error instanceof Error ? error.message : 'Could not compare these charts.');}
  };
  const changeFirst=(p:Person)=>{edited.current=true;setFirst(p);select('');setResult(null)};
  const changeSecond=(p:Person)=>{setSecond(p);setResult(null)};
  return <div className="relation-content">
    <form onSubmit={compare} className="relation-form">
      {account?.items.length ? <div className="relation-account"><label htmlFor="relation-saved">Your saved charts</label>
        <select id="relation-saved" value={picked} onChange={e=>{const item=account.items.find(i=>i.id===e.target.value);if(item){edited.current=true;fill(item);setInfo('Saved chart loaded for this comparison.');}else select('');}}>
          <option value="">Choose a chart</option>{account.items.map(item=><option key={item.id} value={item.id}>{item.input.name||'Unnamed chart'} · {item.input.date}{item.isSelf?' (my chart)':''}</option>)}
        </select>
        {picked&&!account.items.find(i=>i.id===picked)?.isSelf&&<button type="button" disabled={saving} onClick={()=>void savePrimary()}>Use as my chart next time</button>}
      </div>:null}
      <p className="relation-status" role="status">{info}</p>
      <div className="relation-pair">
        <PersonFields id="relation-first" title="Your birth details" data={first} onChange={changeFirst} revision={revisions[0]}/>
        <PersonFields id="relation-second" title="Their birth details" data={second} onChange={changeSecond} revision={revisions[1]}/>
      </div>
      <label className="relation-check relation-consent"><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked)setResult(null)}}/> I have permission to use the other person’s birth details for this comparison.</label>
      <div className="relation-actions"><button type="submit">Compare birth charts</button><button type="button" onClick={()=>{edited.current=true;setFirst(blank());setSecond(blank());setConsent(false);setResult(null);setError('');setInfo('');select('');bump(r=>r.map(i=>i+1))}}>Clear this comparison</button></div>
      {error&&<p className="relation-error" role="alert">{error}</p>}
      <p className="relation-privacy">The comparison runs in this browser. It doesn’t save either person’s entries or share them with anyone.</p>
    </form>
    {result&&<section className="relation-results" aria-labelledby="relation-result-title">
      <h2 id="relation-result-title" ref={heading} tabIndex={-1}>How your charts connect</h2>
      <div className="relation-pair"><Snapshot chart={result.first}/><Snapshot chart={result.second}/></div>
      {(!result.first.timeKnown||!result.second.timeKnown)&&<p>For any unknown time, the calculation uses local noon. That person’s Moon, Rising sign, houses, and any planet that changes sign that day are omitted. The other aspects are approximate.</p>}
      <div className="relation-aspects">{tones.map(({id,title,description,symbol})=>{
        const aspects=result.aspects.filter(a=>a.tone===id);
        return <section key={id} className="relation-tone" data-tone={id}>
          <h3><span aria-hidden="true">{symbol}</span> {title}</h3><p>{description}</p>
          {aspects.length ? <ol>{aspects.slice(0,4).map(a=><li key={`${a.a.id}:${a.b.id}:${a.name}`}><strong>{a.title}</strong><span>{result.first.name}’s {a.a.name} · {a.name} · {result.second.name}’s {a.b.name}</span><small>Separation {a.separation.toFixed(2)}° · {a.orb.toFixed(2)}° from exact</small><p>{a.note}</p></li>)}</ol> : <p>No aspects in this group within the {ORB}° limit.</p>}
          {aspects.length>4&&<details><summary>See {aspects.length-4} more</summary><ol start={5}>{aspects.slice(4).map(a=><li key={`${a.a.id}:${a.b.id}:${a.name}`}><strong>{a.title}</strong><span>{result.first.name}’s {a.a.name} · {a.name} · {result.second.name}’s {a.b.name}</span><small>{a.orb.toFixed(2)}° from exact</small><p>{a.note}</p></li>)}</ol></details>}
        </section>;
      })}</div>
      <details className="relation-method"><summary>How this comparison is calculated</summary><p>The Observatory’s Astronomy Engine calculates geocentric tropical positions. We compare five major aspects across the two charts with a fixed {ORB}° tolerance and show contacts involving the Sun through Mars first. The report doesn’t use house overlays, composite charts, or a match percentage.</p></details>
    </section>}
  </div>;
}
