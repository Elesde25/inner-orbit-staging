'use strict';
window.SacredGeometry=(()=>{
 const phi=(1+Math.sqrt(5))/2;
 function goldenSpiralPath(cx=500,cy=350,startRadius=3.2,turns=2){
  const points=[],end=turns*Math.PI*2,steps=Math.max(160,Math.ceil(turns*120));
  for(let i=0;i<=steps;i++){
   const angle=end*i/steps,r=startRadius*Math.exp((2*Math.log(phi)/Math.PI)*angle);
   points.push(`${i?'L':'M'}${(cx+r*Math.cos(angle)).toFixed(2)} ${(cy+r*Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
 }
 function vesicaMarkup(cx=50,cy=47.5,r=28){
  const offset=r/2;
  return `<g class="sacred-vesica" fill="none"><circle cx="${cx-offset}" cy="${cy}" r="${r}"/><circle cx="${cx+offset}" cy="${cy}" r="${r}"/><path d="M${cx} ${cy-r*Math.sqrt(3)/2}V${cy+r*Math.sqrt(3)/2}"/></g>`;
 }
 function ornament(kind,cx=500,cy=350){
  if(kind==='golden')return `<path class="sacred-golden-spiral" d="${goldenSpiralPath(cx,cy,3.2,2)}"/>`;
  if(kind==='vesica')return vesicaMarkup(cx,cy,92);
  return '';
 }
 return Object.freeze({phi,goldenSpiralPath,vesicaMarkup,ornament});
})();
