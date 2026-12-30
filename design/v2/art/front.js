// front view, 1500 x 1800, drawn to match the try-on positions
const T={light:{skin:'#F5DDD0',shade:'#E7C3B2',line:'#7A4244',hair:'#4A2B33',strand:'#6B4550'},medium:{skin:'#D6A684',shade:'#BF8A67',line:'#5E3028',hair:'#33201F',strand:'#573A38'},deep:{skin:'#94634A',shade:'#7A4C36',line:'#381A14',hair:'#1F1415',strand:'#43302F'}};
const mir=s=>`<g transform="translate(1500 0) scale(-1 1)">${s}</g>`;
module.exports=(t)=>{ const c=T[t];
const jaw='C 376,330 452,436 566,512 C 640,561 690,588 750,588 C 810,588 860,561 934,512 C 1048,436 1124,330 1136,186';
const neckL='M 452,400 C 482,520 500,640 482,742 C 466,826 412,892 322,946 C 214,1010 96,1062 -20,1112';
const ear='M 292,-20 C 262,50 268,136 294,184 C 312,216 350,222 370,196';
return `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1800" viewBox="0 0 1500 1800">
<rect width="1500" height="1800" fill="#E9DDE0"/>
<path d="M 214,-20 C 168,130 176,330 206,520 C 232,690 226,860 176,1100 L 1330,1100 C 1276,870 1262,700 1292,520 C 1322,330 1332,130 1286,-20 Z" fill="${c.hair}"/>
<g fill="none" stroke="${c.strand}" stroke-width="4" stroke-linecap="round"><path d="M 236,40 C 212,220 232,420 256,600 C 276,760 268,880 244,960"/><path d="M 282,300 C 292,460 330,620 340,760 C 344,830 336,880 322,920"/><path d="M 1262,60 C 1290,230 1268,400 1244,580 C 1222,740 1236,880 1262,970"/><path d="M 1214,330 C 1206,470 1172,610 1160,750 C 1156,820 1164,880 1178,920"/></g>
<path d="${neckL} L -20,1820 L 1520,1820 L 1520,1112 C 1404,1062 1286,1010 1178,946 C 1088,892 1034,826 1018,742 C 1000,640 1018,520 1048,400 Z" fill="${c.skin}"/>
<path d="M 452,400 C 470,452 484,520 490,590 C 560,560 660,650 770,716 C 880,776 984,756 1019,744 C 1000,640 1018,520 1048,400 Z" fill="${c.shade}"/>
<g stroke-linecap="round" stroke-linejoin="round" stroke="${c.line}" fill="none">
<g stroke-width="6"><path d="${neckL}"/>${mir(`<path d="${neckL}"/>`)}</g>
<g fill="${c.skin}" stroke="none"><path d="${ear} L 372,-20 Z"/>${mir(`<path d="${ear} L 372,-20 Z"/>`)}</g><g fill="none" stroke-width="6"><path d="${ear}"/>${mir(`<path d="${ear}"/>`)}</g>
<path d="M 356,-20 C 352,60 358,130 364,186 ${jaw} C 1142,130 1148,60 1144,-20 Z" fill="${c.skin}" stroke="none"/>
<path d="M 356,70 C 357,112 360,150 364,186 ${jaw} C 1140,150 1143,112 1144,70" stroke-width="6"/>
<g stroke-width="4"><path d="M 324,-20 C 306,40 310,96 332,136"/>${mir('<path d="M 324,-20 C 306,40 310,96 332,136"/>')}
<path d="M 684,1312 C 610,1268 500,1262 372,1262 C 290,1261 214,1244 152,1212"/>${mir('<path d="M 684,1312 C 610,1268 500,1262 372,1262 C 290,1261 214,1244 152,1212"/>')}
<path d="M 622,1120 C 646,1174 668,1222 692,1266"/>${mir('<path d="M 622,1120 C 646,1174 668,1222 692,1266"/>')}
</g></g></svg>`; };
