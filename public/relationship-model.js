/* Relationship calculations accept planetary longitudes only. Do not pass chart inputs or profile data. */
(function(root){
const math=typeof module==='object'?require('./universe-model.js'):(typeof OrbitMath!=='undefined'?OrbitMath:root.OrbitMath);
const names=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const normalize=value=>(value%360+360)%360;

function placements(chart){
 const source=Array.isArray(chart?.planets)?chart.planets:Array.isArray(chart?.points)?chart.points:null;
 if(!source||source.length!==names.length)throw Error('Each chart must contain ten unique planetary longitudes.');
 const byName=new Map();
 for(const point of source){
  const name=names.find(item=>item.toLowerCase()===String(point?.name||point?.id||'').toLowerCase());
  const longitude=point?.longitude??point?.lon;
  if(!name||byName.has(name)||typeof longitude!=='number'||!Number.isFinite(longitude)||longitude<0||longitude>=360)throw Error('Planet longitudes must be unique numeric values between 0 and 360.');
  byName.set(name,{name,longitude});
 }
 if(names.some(name=>!byName.has(name)))throw Error('Each chart must contain ten unique planetary longitudes.');
 return names.map(name=>byName.get(name));
}

function validOrb(orb){
 const value=orb??6;
 if(!Number.isFinite(value)||value<0||value>8)throw Error('Aspect orb must be between 0 and 8 degrees.');
 return value;
}

function aspectsBetween(a,b,orb){
 const found=math.aspects([{longitude:a.longitude},{longitude:b.longitude}],orb);
 return found.map(item=>({
  aPlanet:a.name,
  bPlanet:b.name,
  type:item.name.toLowerCase(),
  name:item.name,
  angle:item.angle,
  orb:item.orb,
  separation:item.separation,
 }));
}

function synastry(first,second,options={}){
 const a=placements(first),b=placements(second),orb=validOrb(options.orb),result=[];
 for(const left of a)for(const right of b)result.push(...aspectsBetween(left,right,orb));
 return result.sort((x,y)=>x.orb-y.orb||names.indexOf(x.aPlanet)-names.indexOf(y.aPlanet)||names.indexOf(x.bPlanet)-names.indexOf(y.bPlanet));
}

function midpoint(a,b){
 const signed=((b-a+540)%360)-180;
 if(Math.abs(Math.abs(signed)-180)<1e-10)return normalize(Math.min(a,b)+90);
 return normalize(a+signed/2);
}

function composite(first,second,options={}){
 const a=placements(first),b=placements(second),orb=validOrb(options.orb);
 const points=a.map((point,index)=>({name:point.name,longitude:midpoint(point.longitude,b[index].longitude)}));
 return {points,aspects:math.aspects(points,orb).map(item=>({...item}))};
}

const api={synastry,composite};
if(typeof module==='object')module.exports=api;else root.RelationshipModel=api;
})(typeof window==='undefined'?globalThis:window);
