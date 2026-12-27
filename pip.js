'use strict'

// Inline on the planner, self-contained in GitHub's SVG images.
const pipBadges = {
  Today: ['#ff9ed6','M0 12C-28 -6 -7 -19 0 -7C7 -19 28 -6 0 12Z'],
  Gym: ['#ffae84','M-14 -4v8m4 -12V8M10 -8V8m4 -12v8M-9 0H9'],
  Move: ['#82e5fa','M3 -14L-10 2H-1L-3 14L10 -2H1Z'],
  Food: ['#ffdb7d','M-13 0H13Q11 11 0 11T-13 0ZM-6 -5Q-10 -9 -6 -12M2 -5Q-2 -9 2 -12'],
  Dev: ['#c6adff','M-9 -6L-15 0L-9 6M9 -6L15 0L9 6M3 -10L-3 10'],
  Money: ['#70ebcf','M-8 -10H8M-8 -4H8M-5 -10Q9 -3 -7 2L4 12'],
  Profile: ['#ffa8db','M-5 -6a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M-10 10Q-9 -1 0 1Q9 -1 10 10'],
  Done: ['#ffe05e','M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z']
}

function robot(kind='Today', source='./pip.webp'){
  const [tint,path] = pipBadges[kind]
  const stars = [[45,72,1],[220,43,.56],[244,169,.8],[57,204,.48]]
    .map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="twinkle" style="animation-delay:-${i*.55}s" fill="white" d="M0 -17Q2 -2 14 0Q2 2 0 17Q-2 2 -14 0Q-2 -2 0 -17"/></g>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 280 260" width="280" height="260" aria-hidden="true">
  <ellipse cx="136" cy="240" rx="65" ry="8" fill="#5352ac" opacity=".17" class="ground"/>
  <circle cx="142" cy="135" r="101" fill="#fff" fill-opacity=".29"/>
  <ellipse cx="140" cy="138" rx="137" ry="42" transform="rotate(-24 140 138)" stroke="white" stroke-width="1.4" opacity=".82" fill="none"/>
  ${stars}
  <g class="hoverbot"><image x="65" y="9" width="146" height="232" xlink:href="${source}"/></g>
  <g transform="translate(212 99) rotate(12)">
    <g class="satellite">
      <circle cy="4" r="24" fill="#403963" opacity=".24"/>
      <circle r="24" fill="${tint}" stroke="#fff" stroke-width="3"/>
      <path d="${path}" stroke="#24233f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="${['Today','Move','Done'].includes(kind)?'#24233f':'none'}"/>
    </g>
  </g></svg>`
}

if(typeof module!=='undefined') module.exports={robot,pipBadges}
