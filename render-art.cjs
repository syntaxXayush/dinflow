'use strict'
const fs = require('node:fs')
const {robot,pipBadges} = require('./pip.js')
const source = 'data:image/png;base64,'+fs.readFileSync('art/pip.png').toString('base64')
const motion = fs.readFileSync('pip.css','utf8')
const check = process.argv.includes('--check')
fs.mkdirSync('art',{recursive:true})
function render(file,w,h,content){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>${motion}</style>
${content}
</svg>\n`
  const target = 'art/'+file+'.svg'
  if(check){
    if(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==svg.replaceAll('\r\n','\n'))
      throw Error('Stale artwork. Run node render-art.cjs for '+file)
  } else fs.writeFileSync(target,svg)
}

const habits = ['Gym','Move','Food','Dev']
for(const kind of [...habits,'Money']){
  const color = pipBadges[kind][0]
  render(kind.toLowerCase(),280,270,`<rect width="280" height="270" rx="42" fill="${color}" fill-opacity=".38"/>
  <g transform="translate(0 5)">${robot(kind,source)}</g>`)
}
const goals = habits.map((kind,i)=>`<g transform="translate(${61+137*i} 268)">
  <rect width="124" height="44" rx="22" fill="#1e1d39"/>
  <circle cx="23" cy="22" r="11" fill="${pipBadges[kind][0]}"/>
  <path class="tick" style="animation-delay:${i*.55}s" fill="none" d="M18 22l4 4 7-8" stroke="#1e1d39" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="45" y="29" fill="white" font-size="20" font-weight="700">${kind}</text></g>`).join('')
render('dinflow',1120,380,`<defs>
  <linearGradient id="sky" x2="1" y2=".45"><stop stop-color="#ffe3fa"/><stop offset=".5" stop-color="#d8dbff"/><stop offset="1" stop-color="#68f3ff"/></linearGradient>
  <pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" stroke="#fff" stroke-opacity=".36" fill="none"/></pattern>
</defs>
<rect width="1120" height="380" rx="40" fill="url(#sky)"/>
<rect width="1120" height="380" rx="40" fill="url(#grid)"/>
<g font-family="Arial,Helvetica,sans-serif" fill="#201b3d">
  <text x="62" y="70" font-size="17" letter-spacing="4" font-weight="700">DAILY HABIT TRACKER</text>
  <text x="55" y="183" font-weight="900" font-size="124" letter-spacing="-8">dinflow<tspan fill="#ec428f">.</tspan></text>
  <text x="62" y="228" font-size="29" letter-spacing="-.8">Four check-ins. One day at a time.</text>
  ${goals}
</g>
<g transform="translate(696 14) scale(1.36)">${robot('Today',source)}</g>`)
