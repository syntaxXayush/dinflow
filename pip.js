// Pip is generated from local SVG paths. The same renderer draws the README illustrations.
const robot = (kind='Today',banner=false)=>{
const skin={Today:'#c4fc70',Gym:'#ff915d',Move:'#74d9fa',Food:'#ffd46d',Dev:'#c5a6ff',Money:'#70edbd',Profile:'#ff9ac3',Done:'#c4fc70'}[kind]
const star=(x,y,s,c='#fffbe8')=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-14Q2-2 12 0Q2 2 0 14Q-2 2-12 0Q-2-2 0-14Z"/>`
const eye=kind==='Done'?'<path d="M80 109q8-15 16 0m24 0q8-15 16 0" fill="none" stroke="#c5ff79" stroke-width="6"/>':'<rect x="84" y="93" width="10" height="21" rx="5"/><rect x="122" y="93" width="10" height="21" rx="5"/>'
const prop={
Gym:'<path d="M166 110h62" stroke="#17242c" stroke-width="9"/><path d="M173 99v22m10-28v34m31-34v34m10-28v22" stroke="#17242c" stroke-width="11"/><path d="M173 99v20m10-26v32m31-32v32m10-26v20" stroke="#9b96e4" stroke-width="5"/>',
Dev:'<rect x="170" y="84" width="64" height="39" rx="12" fill="#252543"/><path d="m189 97-7 6 7 6m24-12 7 6-7 6m-10-14-6 17" fill="none" stroke="#e1ceff" stroke-width="4"/>',
Money:'<circle cx="200" cy="100" r="24" fill="#ffac38"/><circle cx="198" cy="97" r="19" fill="#ffde6c" stroke-width="2"/><path d="M190 87h16m-16 6h14m-13-6q16 4 0 12l11 9" stroke-width="3" fill="none"/>',
Food:'<path d="M175 106a25 20 0 0 1 50 0" fill="#fffde8"/><circle cx="190" cy="94" r="9" fill="#8cbe51"/><circle cx="206" cy="95" r="7" fill="#ff6949"/><path d="M170 102h60q-4 25-30 25t-30-25" fill="#ff8058"/><path d="M181 112h38" stroke="#ffce8c"/>',
Move:'<path d="M177 85h21l7 17 22 7q8 3 4 13h-60v-17Z" fill="#91ef98"/><path d="M172 115h58m-32-18-7 4m14 2-7 4" fill="none"/>',
Profile:'<path d="M200 121Q154 89 184 83q10-1 16 9 15-23 26-3 6 12-26 32" fill="#ff8699"/>',
Done:'<path d="M200 118l-19 8 3-20-14-14 20-3 10-18 10 18 20 3-14 14 3 20Z" fill="#ffdb58"/>',
Today:'<path d="M188 125q-8-7-4-13 4-5 10 1l-2-15q0-9 8-6l4 14 6-12q7-5 9 2l-5 22-6 9Z" fill="#fff9e9"/>'
}[kind]
const art=`<ellipse cx="120" cy="231" rx="58" ry="6" fill="#0e1921" opacity=".15"/>
<g class="spark">${star(37,56,.86)}${star(207,47,.55)}${star(184,192,.7)}${star(51,184,.46)}</g>
<g class="float" stroke="#132031" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(-7 120 125)">
<path d="M98 175l-7 26m43-27 9 25" stroke-width="18"/>
<path d="M98 175l-7 26m43-27 9 25" stroke="#8892a4" stroke-width="10"/>
<path d="M76 194q15-8 29 3v16H68q-7-9 8-19ZM132 197q13-11 29-3 14 9 7 19h-36Z" fill="url(#milk)"/>
<path d="M70 209h33m33 0h30" stroke-width="5"/>
<path d="M92 148q-22-3-34 14" fill="none" stroke-width="19"/><path d="M92 148q-22-3-34 14" fill="none" stroke="#697585" stroke-width="9"/>
<rect x="47" y="152" width="28" height="33" rx="14" transform="rotate(29 61 168)" fill="url(#milk)"/>

<rect x="82" y="129" width="70" height="57" rx="22" fill="url(#milk)"/>
<rect x="95" y="148" width="40" height="24" rx="9" fill="#1b2939"/>
<path d="m107 159 6 6 11-12" stroke="${skin}" fill="none"/>
<path d="M114 54V37" stroke-width="7"/><circle cx="114" cy="29" r="10" fill="${skin}"/>
<rect x="34" y="74" width="156" height="47" rx="17" fill="${skin}"/>
<rect x="45" y="47" width="134" height="96" rx="40" fill="url(#milk)"/>
<path d="M62 76q8-19 32-19h28" fill="none" stroke="#fff" stroke-width="6"/>
<rect x="55" y="70" width="109" height="61" rx="28" fill="url(#glass)"/>
<path d="M67 89q5-12 23-12" stroke="#ffffff" opacity=".3" fill="none"/>
<g class="blink" fill="#beff86" stroke="none">${eye}</g>
<path d="M103 111q5 7 11 0" fill="none" stroke="#bdff8d" stroke-width="3"/>
<path d="M72 111h6m61 0h6" stroke="#ff937f" stroke-width="5"/>
<g class="${kind==='Today'?'wave':'lift'}" ><path d="M143 151q39 28 55-16" fill="none" stroke-width="21"/><path d="M143 151q39 28 55-16" fill="none" stroke="#758194" stroke-width="11"/>
<rect x="184" y="119" width="30" height="25" rx="11" fill="url(#milk)"/>${prop}</g>
</g></g>`
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${banner?'1040 330':'250 245'}" width="${banner?1040:250}" height="${banner?330:245}" role="img" aria-label="Pip, Dinflow’s little robot">
<defs>
<linearGradient id="milk" x2=".26" y2="1"><stop stop-color="#fffef5"/><stop offset=".68" stop-color="#fff6df"/><stop offset="1" stop-color="#c2c1b9"/></linearGradient>
<linearGradient id="glass" x2=".4" y2="1"><stop stop-color="#49536c"/><stop offset="1" stop-color="#101e29"/></linearGradient>
<pattern id="dots" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#92a6b4" opacity=".22"/></pattern></defs>
<style>
@keyframes drift{50%{transform:translateY(-7px)}}@keyframes wink{0%,38%,43%,100%{transform:scaleY(1)}40%{transform:scaleY(.09)}}@keyframes wave{20%,40%{transform:rotate(14deg)}30%,50%{transform:rotate(-9deg)}}@keyframes bob{50%{transform:rotate(-7deg)}}@keyframes glow{50%{opacity:.35}}
@media (prefers-reduced-motion:no-preference){.float{animation:drift 3.6s ease-in-out infinite}.blink{transform-origin:108px 104px;animation:wink 4.6s infinite}.wave,.lift{transform-origin:154px 151px;animation:wave 4s ease-in-out infinite}.lift{animation:bob 2.2s ease-in-out infinite}.spark{animation:glow 2s ease-in-out infinite}}
</style>
${banner?`<rect width="1040" height="330" rx="32" fill="#111b23"/><rect width="1040" height="330" rx="32" fill="url(#dots)"/>
<circle cx="811" cy="165" r="150" fill="#c3f87d"/>
<ellipse cx="810" cy="170" rx="210" ry="64" transform="rotate(-22 810 170)" stroke="#f4ffd9" opacity=".65" fill="none" stroke-width="2"/>
<g font-family="Arial, sans-serif" fill="#f6f7ee"><text x="56" y="75" font-size="17" font-weight="700" letter-spacing="4" fill="#c3f87d">DAILY HABIT TRACKER</text>
<text x="49" y="182" font-size="109" font-weight="900" letter-spacing="-6">dinflow<tspan fill="#c3f87d">.</tspan></text>
<text x="57" y="235" font-size="26">Four check-ins. One day at a time.</text></g>
${Array.from({length:22},(_,i)=>`<rect x="${58+i*22}" y="270" width="15" height="15" rx="4" fill="${['#27343c','#5d845c','#c4fc70','#9cd865','#385844'][(i*i+4*i+2)%13%5]}"/>`).join('')}
<g transform="translate(648 13) scale(1.26)">${art}</g>`:art}</svg>`
}
if(typeof module!=='undefined')module.exports=robot
