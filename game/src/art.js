// Original SVG silhouettes drawn in code: the lantern-keeper and tower creatures.
function svg(size, body) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-hidden="true">${body}</svg>`;
}
const eyes = (x1, x2, y, color = '#ffe9ad') =>
  `<circle cx="${x1}" cy="${y}" r="6" fill="${color}"/><circle cx="${x2}" cy="${y}" r="6" fill="${color}"/>
   <circle cx="${x1}" cy="${y}" r="2.6" fill="#10131a"/><circle cx="${x2}" cy="${y}" r="2.6" fill="#10131a"/>`;
export function keeperArt(size = 190) {
  return svg(size, `
    <ellipse cx="100" cy="186" rx="58" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M100 26 L136 74 L128 182 L72 182 L64 74 Z" fill="#1d5a74"/>
    <path d="M100 26 L136 74 L128 182 L100 182 Z" fill="#17465c"/>
    <path d="M64 74 L100 40 L136 74 L124 84 L100 60 L76 84 Z" fill="#f5a623"/>
    <circle cx="100" cy="72" r="21" fill="#f2c99a"/>
    <path d="M78 66 Q100 38 122 66 L116 52 Q100 42 84 52 Z" fill="#123a4e"/>
    ${eyes(92, 108, 72, '#ffffff')}
    <path d="M88 86 Q100 92 112 86" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M128 96 L158 122" stroke="#f2c99a" stroke-width="11" stroke-linecap="round"/>
    <path d="M158 122 L158 138" stroke="#8a5a10" stroke-width="5"/>
    <rect x="140" y="138" width="36" height="42" rx="7" fill="#3d2c10" stroke="#f5a623" stroke-width="4"/>
    <circle cx="158" cy="159" r="13" fill="#ffd76a"/>
    <circle cx="158" cy="159" r="24" fill="rgba(255,190,70,.28)"/>
    <path d="M72 100 L52 140" stroke="#1d5a74" stroke-width="15" stroke-linecap="round"/>
    <rect x="82" y="118" width="36" height="9" rx="4" fill="#f5a623"/>`);
}
const CREATURES = {
  eel: (s) => svg(s, `
    <ellipse cx="100" cy="184" rx="66" ry="9" fill="rgba(0,0,0,.35)"/>
    <path d="M28 168 Q20 96 74 78 Q60 40 104 30 Q150 20 158 62 Q164 98 128 108 Q168 118 160 152 Q152 184 104 180 Q44 188 28 168Z" fill="#2e8a6e"/>
    <path d="M74 78 Q60 40 104 30 Q128 24 144 38 Q104 44 92 84Z" fill="#57c493"/>
    <path d="M128 108 Q168 118 160 152 Q156 172 132 178 Q146 138 118 118Z" fill="#1f6a52"/>
    ${eyes(112, 140, 62)}
    <path d="M104 88 Q126 100 150 86 L142 100 L132 90 L122 102 L112 90Z" fill="#eafcff"/>
    <path d="M40 140 Q64 128 84 142" stroke="#9df0c8" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  chorister: (s) => svg(s, `
    <ellipse cx="100" cy="186" rx="56" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M100 22 L140 84 L134 184 L66 184 L60 84Z" fill="#3a4a8a"/>
    <path d="M100 22 L140 84 L134 184 L100 184Z" fill="#2c3868"/>
    <ellipse cx="100" cy="76" rx="27" ry="32" fill="#dfe9f5"/>
    ${eyes(90, 110, 72, '#9fd8f5')}
    <ellipse cx="100" cy="94" rx="8" ry="12" fill="#22304d"/>
    <path d="M66 120 Q100 138 134 120 L130 150 Q100 164 70 150Z" fill="#f5a623"/>
    <path d="M60 96 L34 140 M140 96 L166 140" stroke="#3a4a8a" stroke-width="15" stroke-linecap="round"/>
    <circle cx="34" cy="146" r="9" fill="#dfe9f5"/><circle cx="166" cy="146" r="9" fill="#dfe9f5"/>`),
  crab: (s) => svg(s, `
    <ellipse cx="100" cy="184" rx="74" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M34 158 L10 184 M52 168 L36 190 M166 158 L190 184 M148 168 L164 190" stroke="#8a4a20" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="68" ry="48" fill="#b35c28"/>
    <ellipse cx="100" cy="112" rx="52" ry="34" fill="#d97b3f"/>
    <path d="M52 96 Q30 60 58 44 Q84 58 74 92Z M148 96 Q170 60 142 44 Q116 58 126 92Z" fill="#c96a30"/>
    <path d="M58 44 L74 66 M142 44 L126 66" stroke="#7a3d16" stroke-width="6"/>
    <path d="M84 84 L80 58 M116 84 L120 58" stroke="#7a3d16" stroke-width="7" stroke-linecap="round"/>
    ${eyes(80, 120, 52)}
    <path d="M74 140 Q100 154 126 140" stroke="#5c2c0e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="116" r="7" fill="#8a4a20"/><circle cx="128" cy="104" r="6" fill="#8a4a20"/><circle cx="104" cy="128" r="5" fill="#8a4a20"/>`),
  bat: (s) => svg(s, `
    <ellipse cx="100" cy="184" rx="50" ry="9" fill="rgba(0,0,0,.35)"/>
    <path d="M84 92 Q30 40 8 84 Q34 92 26 122 Q56 116 78 140Z M116 92 Q170 40 192 84 Q166 92 174 122 Q144 116 122 140Z" fill="#4a3a7a"/>
    <ellipse cx="100" cy="118" rx="34" ry="46" fill="#5c4a96"/>
    <path d="M76 84 L68 48 L92 70 M124 84 L132 48 L108 70" fill="#4a3a7a"/>
    ${eyes(88, 112, 104, '#ff9db0')}
    <path d="M86 126 L94 140 L100 128 L106 140 L114 126" fill="#ffffff"/>
    <path d="M84 162 L78 182 M116 162 L122 182" stroke="#4a3a7a" stroke-width="8" stroke-linecap="round"/>`),
  wisp: (s) => svg(s, `
    <ellipse cx="100" cy="186" rx="44" ry="9" fill="rgba(0,0,0,.3)"/>
    <path d="M100 18 Q152 66 146 118 Q142 156 118 142 Q112 172 96 148 Q82 176 72 144 Q48 158 54 116 Q50 62 100 18Z" fill="#3fa8c9"/>
    <path d="M100 40 Q134 76 130 116 Q108 96 100 128 Q92 96 70 116 Q66 76 100 40Z" fill="#7ce0d9"/>
    ${eyes(86, 114, 96, '#ffffff')}
    <ellipse cx="100" cy="120" rx="9" ry="13" fill="#0d4a63"/>
    <circle cx="58" cy="70" r="7" fill="#9fe8f5"/><circle cx="150" cy="92" r="6" fill="#9fe8f5"/><circle cx="138" cy="44" r="5" fill="#9fe8f5"/>`),
  knight: (s) => svg(s, `
    <ellipse cx="100" cy="188" rx="58" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M62 92 L138 92 L132 184 L68 184Z" fill="#6e7a8a"/>
    <path d="M100 92 L138 92 L132 184 L100 184Z" fill="#57626f"/>
    <rect x="66" y="30" width="68" height="62" rx="16" fill="#8a97a8"/>
    <rect x="66" y="30" width="34" height="62" rx="16" fill="#a8b6c6"/>
    <rect x="78" y="56" width="44" height="10" rx="5" fill="#10131a"/>
    ${eyes(90, 110, 61, '#ffcf5c')}
    <path d="M100 30 Q100 6 128 10 Q112 20 112 32Z" fill="#d93b2b"/>
    <circle cx="100" cy="128" r="24" fill="#f5a623" stroke="#7a5210" stroke-width="5"/>
    <path d="M100 108 L100 148 M80 128 L120 128 M86 114 L114 142 M114 114 L86 142" stroke="#7a5210" stroke-width="5"/>
    <path d="M138 104 L172 74 L182 84 L150 124Z" fill="#c9d6e2"/>
    <path d="M62 104 L34 140" stroke="#6e7a8a" stroke-width="16" stroke-linecap="round"/>
    <path d="M18 118 L52 118 L48 164 Q34 176 22 164Z" fill="#3d84b8" stroke="#bfe9ff" stroke-width="4"/>`),
  golem: (s) => svg(s, `
    <ellipse cx="100" cy="188" rx="70" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M52 70 Q100 34 148 70 L156 158 Q100 182 44 158Z" fill="#8a6a3a"/>
    <path d="M52 70 Q100 34 148 70 L150 104 Q100 82 50 104Z" fill="#b38a4a"/>
    <rect x="40" y="152" width="120" height="20" rx="9" fill="#6e5226"/>
    <circle cx="100" cy="186" r="13" fill="#4a3a1c"/>
    ${eyes(78, 122, 104, '#ffcf5c')}
    <path d="M70 136 Q100 150 130 136" stroke="#4a3a1c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M48 96 L14 148 M152 96 L186 148" stroke="#8a6a3a" stroke-width="22" stroke-linecap="round"/>
    <circle cx="14" cy="156" r="17" fill="#6e5226"/><circle cx="186" cy="156" r="17" fill="#6e5226"/>
    <path d="M100 40 L100 22 M84 26 L116 26" stroke="#6e5226" stroke-width="9" stroke-linecap="round"/>`),
  widow: (s) => svg(s, `
    <ellipse cx="100" cy="188" rx="64" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M64 120 Q14 96 12 150 M70 140 Q24 138 22 178 M136 120 Q186 96 188 150 M130 140 Q176 138 178 178" stroke="#2c2438" stroke-width="11" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="138" rx="46" ry="42" fill="#3a2e52"/>
    <path d="M78 116 Q100 100 122 116 Q112 150 100 168 Q88 150 78 116Z" fill="#d93b6e"/>
    <circle cx="100" cy="78" r="34" fill="#4a3a6e"/>
    ${eyes(86, 114, 74, '#ff9db0')}
    <circle cx="72" cy="88" r="5" fill="#ff9db0"/><circle cx="128" cy="88" r="5" fill="#ff9db0"/>
    <path d="M84 98 L92 112 L100 100 L108 112 L116 98" fill="#ffffff"/>
    <path d="M66 58 Q100 30 134 58 L126 40 Q100 26 74 40Z" fill="#191224"/>`),
  warden: (s) => svg(s, `
    <ellipse cx="100" cy="190" rx="74" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M38 78 Q100 18 162 78 L172 164 Q100 192 28 164Z" fill="#7a4a1e"/>
    <path d="M38 78 Q100 18 162 78 L166 112 Q100 76 34 112Z" fill="#a86a2c"/>
    <rect x="24" y="156" width="152" height="24" rx="11" fill="#5c3612"/>
    <circle cx="100" cy="188" r="14" fill="#2c1a06"/>
    ${eyes(72, 128, 108, '#ffd76a')}
    <path d="M58 142 Q100 162 142 142 L132 156 L118 144 L100 158 L82 144 L68 156Z" fill="#ffe9ad"/>
    <path d="M34 104 L2 156 M166 104 L198 156" stroke="#7a4a1e" stroke-width="24" stroke-linecap="round"/>
    <circle cx="4" cy="164" r="18" fill="#5c3612"/><circle cx="196" cy="164" r="18" fill="#5c3612"/>
    <path d="M100 34 L100 12 M76 14 L124 14" stroke="#5c3612" stroke-width="11" stroke-linecap="round"/>
    <path d="M60 60 Q74 88 62 116 M140 60 Q126 88 138 116" stroke="rgba(255,215,106,.5)" stroke-width="5" fill="none"/>`),
};
export function enemyArt(art, size = 190) {
  return (CREATURES[art] || CREATURES.wisp)(size);
}
