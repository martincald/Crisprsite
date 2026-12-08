const C={none:'#24242B',cyan:'#22D3EE',magenta:'#F472B6',amber:'#FBBF24',lime:'#A3E635'};
function cow({mouth='open',dir='right',edit='none',mood='happy',detail='full'}={}){
  const a={open:32,half:16,closed:2}[mouth];
  const cx=48,cy=54,R=40;
  const Q=(d,r)=>{const t=d*Math.PI/180;return [+(cx+r*Math.cos(t)).toFixed(2),+(cy-r*Math.sin(t)).toFixed(2)]};
  const P=(d,r)=>Q(d,r).join(' ');
  const body=`M${cx} ${cy} L${P(a,R-5)} Q${P(a,R)} ${P(a+7,R)} A${R} ${R} 0 1 0 ${P(-a-7,R)} Q${P(-a,R)} ${P(-a,R-5)} Z`;
  const muzzle=`M${P(a,R-5)} Q${P(a,R)} ${P(a+7,R)} A${R} ${R} 0 0 0 ${P(a+22,R)} C${P(a+19,28)} ${P(a+10,21)} ${P(a,21)} Z`;
  const chin=`M${P(-a,R-5)} Q${P(-a,R)} ${P(-a-7,R)} A${R} ${R} 0 0 1 ${P(-a-15,R)} C${P(-a-12,31)} ${P(-a-6,27)} ${P(-a,27)} Z`;
  const left=`M${P(160,R)} A${R} ${R} 0 0 0 ${P(200,R)} C${P(196,30)} ${P(188,24)} ${P(178,25)} C${P(170,26)} ${P(163,31)} ${P(160,R)} Z`;
  const belly=`M${P(222,R)} A${R} ${R} 0 0 0 ${P(262,R)} C${P(258,30)} ${P(248,25)} ${P(240,27)} C${P(232,29)} ${P(224,32)} ${P(222,R)} Z`;
  const shade=`M${P(190,R)} A${R} ${R} 0 0 0 ${P(300,R)} A46 46 0 0 1 ${P(190,R)} Z`;
  const n=Q(a+8,33);
  const turn={right:'',left:'matrix(-1 0 0 1 96 0)',up:'rotate(-90 48 54)',down:'rotate(-90 48 54) matrix(-1 0 0 1 96 0)'}[dir];
  const spot=C[edit]; const full=detail!=='simple';
  const eyes = mood==='hurt'
   ? `<path d="M52.8 26.8 L58.2 32.2 M58.2 26.8 L52.8 32.2" stroke="#101014" stroke-width="2.2" stroke-linecap="round"/>`
   : `<circle cx="57.2" cy="29.9" r="3.7" fill="#101014"/><circle cx="58.6" cy="28.3" r="1.3" fill="#fff"/>`;
  const glow = edit==='none'?'':` style="filter:drop-shadow(0 0 6px ${spot}99)"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -4 116 116" width="WIDTH" height="WIDTH"${glow}><g transform="${turn}">
${full?`<path d="M12 69 C5 70, 1.5 75, 2.8 84" fill="none" stroke="#EADCC0" stroke-width="3.2" stroke-linecap="round"/><path d="M2.8 82 C-0.6 84.5, -1 90, 2.6 94 C6 90, 6.2 84.5, 2.8 82 Z" fill="#24242B"/>`:''}
<path d="M30 22.8 C22 10, 12 8, 6 11 C8 19, 14 27, 20.4 30.9 Z" fill="#24242B"/>
<path d="M26.5 22.5 C21 15, 14 12.5, 10 13.5 C12.5 18.5, 16.5 23.5, 21.5 27 Z" fill="#F4A3B5"/>
<path d="M43 16 C40.5 9, 43.5 4, 49 1.5 C46.5 6, 46.5 11, 49.5 15 Z" fill="#D6C6A4"/>
<path d="M53.1 17.4 C52 9, 58 4, 67 3 C63.5 7, 63 13, 63 20.2 Z" fill="#EFE3C8"/>
<path d="${body}" fill="#FBF6EC"/>
<path d="${left}" fill="${spot}"/>
<path d="${belly}" fill="${spot}"/>
<path d="M45 28 C46 21.5, 52 19, 58 20.5 C64 22, 65.5 29, 62.5 34.5 C59 40, 50.5 40.5, 46.5 37 C43.5 34.5, 43.5 31, 45 28 Z" fill="${spot}"/>
${full?`<ellipse cx="60" cy="76" rx="4.2" ry="3.4" fill="${spot}"/>`:''}
<path d="${muzzle}" fill="#F29BB0"/>
<circle cx="${n[0]}" cy="${n[1]}" r="1.5" fill="#B85C74"/>
${full?`<path d="${chin}" fill="#F6C6D0"/><path d="${shade}" fill="rgba(60,40,20,0.10)"/>`:''}
<circle cx="55.5" cy="29.5" r="6.4" fill="#FFFFFF"/>
${eyes}
</g></svg>`;
}
module.exports=cow;
if(require.main===module){
  const fs=require('fs');
  const items=[['open'],['half'],['closed'],['open','left'],['open','up'],['open','down'],['open','right','cyan'],['open','right','magenta'],['open','right','amber','hurt'],['open','right','lime','happy','simple']];
  let x=0, parts=[];
  items.forEach(([m,d='right',e='none',mo='happy',de='full'],i)=>{
    const s=cow({mouth:m,dir:d,edit:e,mood:mo,detail:de}).replace(/WIDTH/g,'180').replace('<svg ',`<svg x="${(i%5)*200}" y="${Math.floor(i/5)*200}" `);
    parts.push(s);
  });
  fs.writeFileSync('sheet.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="400"><rect width="1000" height="400" fill="#0B0D12"/>${parts.join('')}</svg>`);
  fs.writeFileSync('big.svg',cow({}).replace(/WIDTH/g,'600').replace('<svg ','<svg style="background:#0B0D12" '));
  const small=[24,36,48].map((w,i)=>cow({detail:w<40?'simple':'full'}).replace(/WIDTH/g,w).replace('<svg ',`<svg x="${10+i*70}" y="10" `)).join('');
  fs.writeFileSync('small.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="70"><rect width="240" height="70" fill="#0B0D12"/>${small}</svg>`);
}
