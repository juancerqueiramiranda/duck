// node montar.mjs <pasta de saída>
import {cores,nadando,rosto,palavra} from './pato.mjs';import fs from 'fs';
const out=process.argv[2];
const rects=(g,dx=0,dy=0,cor=cores)=>{const m={};g.forEach((l,y)=>{for(let x=0;x<l.length;){const c=l[x];let n=1;while(l[x+n]===c)n++;if(c!=='.')(m[c]??=[]).push(`M${x+dx} ${y+dy}h${n}v1h-${n}z`);x+=n}});return Object.entries(m).map(([c,d])=>`<path fill="${cor[c]}" d="${d.join('')}"/>`).join('')};
const LOGO=`<svg viewBox="0 0 62 16" shape-rendering="crispEdges" role="img" aria-label="Duck">${rects(rosto)}${rects(palavra,19,4)}</svg>`;
const icone=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges"><path fill="#38c6f4" d="M2 0h16v1h1v1h1v16h-1v1h-1v1h-16v-1h-1v-1h-1v-16h1v-1h1z"/>${rects(rosto,2,4)}</svg>`;
const onda=(id,cor)=>`<svg class="onda" aria-hidden="true" shape-rendering="crispEdges"><defs><pattern id="${id}" width="72" height="36" patternUnits="userSpaceOnUse"><path fill="${cor}" d="M0 24h12v12h-12zM36 24h12v12h-12zM48 12h24v24h-24z"/></pattern></defs><rect width="100%" height="36" fill="url(#${id})"/></svg>`;
// disquete: a etiqueta vale 1,44 MB e cada pato ocupa 0,4 MB dela
const DISQ=(()=>{const fatia=68*.4/1.44;let s='';for(let i=0;i<3;i++)s+=`<rect x="${(14+i*fatia).toFixed(2)}" y="49" width="${(fatia-1).toFixed(2)}" height="33" fill="#38c6f4"/><g transform="translate(${(14+i*fatia+1.1).toFixed(2)} 57.5) scale(.95)">${rects(rosto)}</g>`;
return `<svg class="disq" viewBox="0 0 96 96" role="img" aria-label="Disquete com três patos do Duck na etiqueta, e ainda sobra espaço"><path fill="#17181c" d="M4 0h80v4h4v4h4v4h4v80h-4v4H4v-4H0V4h4z"/><path fill="#c9d3e0" d="M24 0h48v30H24z"/><path fill="#17181c" d="M54 5h11v20H54z"/><path fill="#fff" d="M12 40h72v56H12z"/><path fill="#ff5d52" d="M12 40h72v5H12z"/>${s}<path fill="#9fb0c4" d="M14 87h40v2H14z"/></svg>`})();
const MOS=(()=>{let s='';const L=palavra[0].length+6,A=18,w=palavra;for(let y=0;y<A;y++)for(let x=0;x<L;x++){const on=w[y-3]?.[x-3]==='k',r=Math.abs(Math.sin(x*127.1+y*311.7)*43758.5)%1;s+=on?`<path fill="${r<.16?'#ffe066':r<.3?'#f7c40f':'#ffd21f'}" d="M${x+.06} ${y+.06}h.88v.88h-.88z"/>`:''}
return `<svg id="mosaico" viewBox="2.5 2.5 ${L-5} ${A-5}" role="img" aria-label="duck escrito em azulejos no fundo da piscina"><defs><pattern id="az" width="1" height="1" patternUnits="userSpaceOnUse"><path fill="#0b568f" d="M.06 .06h.88v.88h-.88z"/></pattern></defs><rect width="${L}" height="${A}" fill="url(#az)"/>${s}</svg>`})();
const js=`const CORES=${JSON.stringify(cores)},NADANDO=${JSON.stringify(nadando)};\n`+fs.readFileSync('site.js','utf8');
let h=fs.readFileSync('modelo.html','utf8');
for(const[k,v]of Object.entries({LOGO,DISQUETE:DISQ,MOSAICO:MOS,ONDA_MEIO:onda('o1','#0a659c'),ONDA_PISO:onda('o2','#08487a'),SCRIPT:js}))h=h.replace(`{{${k}}}`,()=>v);
fs.writeFileSync(out+'/index.html',h);fs.writeFileSync(out+'/icone.svg',icone);for(const f of['espaco.mp4','espaco.jpg','piscina.mp4','piscina.jpg','logo.jpg'])fs.copyFileSync('videos/'+f,out+'/'+f);console.log((h.length/1024).toFixed(1)+' KB');
