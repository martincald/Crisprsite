function tick(c, legs, edited=false){
  const body = edited ? '#3A4A8F' : c, leg = edited ? '#2C3870' : legs;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="WIDTH" height="WIDTH">
<g fill="none" stroke="${leg}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
<path d="M13 17 L7.5 12.5 L4 14"/><path d="M12 21 L5.5 20 L2.5 23"/><path d="M12.5 25 L6.5 27.5 L4.5 32"/><path d="M14.5 28.5 L11 33 L10.5 37.5"/>
<path d="M27 17 L32.5 12.5 L36 14"/><path d="M28 21 L34.5 20 L37.5 23"/><path d="M27.5 25 L33.5 27.5 L35.5 32"/><path d="M25.5 28.5 L29 33 L29.5 37.5"/>
</g>
<path d="M17.2 10 L18.4 4.5 M22.8 10 L21.6 4.5" stroke="${leg}" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="20" cy="10.5" rx="4.2" ry="3" fill="${leg}"/>
<path d="M20 12 C28 12, 30.5 19, 30 25 C29.5 32, 25 36.5, 20 36.5 C15 36.5, 10.5 32, 10 25 C9.5 19, 12 12, 20 12 Z" fill="${body}"/>
<path d="M20 12 C25.5 12, 27.5 15.5, 27.5 19 C27.5 22.5, 24 24.5, 20 24.5 C16 24.5, 12.5 22.5, 12.5 19 C12.5 15.5, 14.5 12, 20 12 Z" fill="rgba(0,0,0,0.22)"/>
<path d="M13.5 31 Q16 33.5 20 33.6 Q24 33.5 26.5 31" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="16.6" cy="19" r="3.4" fill="#fff"/><circle cx="23.4" cy="19" r="3.4" fill="#fff"/>
${edited?`<path d="M15 19.2 Q16.6 17.6 18.2 19.2 M21.8 19.2 Q23.4 17.6 25 19.2" fill="none" stroke="#101014" stroke-width="1.6" stroke-linecap="round"/>`:`<circle cx="17.6" cy="19.6" r="1.7" fill="#101014"/><circle cx="24.4" cy="19.6" r="1.7" fill="#101014"/>`}
</svg>`;
}
module.exports=tick;
if(require.main===module){
 const cols=[['#22D3EE','#0E9FB8'],['#F472B6','#C94C8E'],['#FBBF24','#C78E0B'],['#A3E635','#71A81A']];
 let parts=cols.map(([c,l],i)=>tick(c,l).replace(/WIDTH/g,140).replace('<svg ',`<svg x="${i*160+10}" y="10" `)).join('');
 parts+=tick('#22D3EE','#0E9FB8',true).replace(/WIDTH/g,140).replace('<svg ',`<svg x="650" y="10" `);
 parts+=cols.map(([c,l],i)=>tick(c,l).replace(/WIDTH/g,34).replace('<svg ',`<svg x="${i*44+10}" y="165" `)).join('');
 require('fs').writeFileSync('ticks.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="210"><rect width="820" height="210" fill="#0B0D12"/>${parts}</svg>`);
}
