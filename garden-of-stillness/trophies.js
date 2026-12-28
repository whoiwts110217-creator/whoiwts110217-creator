import {DISCOVERY_IDS} from './discoveries.js';
export const TROPHIES=[
 ['first','First Light','Answer your first scripture question correctly.','✧','bronze',p=>p.correct>=1],
 ['lap','Garden Walker','Complete a garden trail.','✿','bronze',p=>p.laps>=1],
 ['perfect','Lamp to My Feet','Answer all eight questions in a single trail correctly.','✦','gold',p=>p.perfect>=1],
 ['three','Faithful Steps','Complete three trails.','Ⅲ','silver',p=>p.laps>=3],
 ['books10','Open Book','Identify passages from ten different Bible books.','▤','silver',p=>p.books.length>=10],
 ['books33','Halfway Library','Identify passages from thirty-three Bible books.','▥','silver',p=>p.books.length>=33],
 ['books66','66 Books','Identify a verified passage from every Bible book.','66','gold',p=>p.books.length===66],
 ['daily','Daily Fellowship Trail','Earn a daily challenge medal (at least six correct).','☀','silver',p=>p.dailyCount>=1],
 ['daily7','Seven Days of Discovery','Earn medals on seven distinct days.','7','gold',p=>p.dailyCount>=7],
 ['motion100','Ready Feet','Record 100 estimated movement steps, optionally.','♧','bronze',p=>p.steps>=100],
 ['motion1000','Active Explorer','Record 1,000 estimated movement steps, optionally.','✺','silver',p=>p.steps>=1000],
 ['level5','Stillness Steward','Reach the 20% maximum outdoor jogging bonus.','Ⅴ','gold',p=>p.correct+Math.floor(p.steps/20)>=15],
 ['discovery1','A Hidden Corner','Discover the first Scripture marker.','✧','bronze',p=>(p.discoveries?.length||0)>=1],
 ['discovery4','Path of Words','Discover four different Scripture markers.','Ⅳ','silver',p=>(p.discoveries?.length||0)>=4],
 ['discovery8','Eight Quiet Paths','Discover all eight Scripture markers.','8','gold',p=>DISCOVERY_IDS.every(id=>p.discoveries?.includes(id))]
];
export function earnedTrophies(p){return TROPHIES.filter(t=>t[5](p)).map(t=>t[0]);}
export function dateKey(d=new Date()){return d.toISOString().slice(0,10);}
export function dailySeed(day){const n=Date.parse(day+'T00:00:00Z');return Number.isFinite(n)?Math.floor(n/86400000):0;}
export function trophyIcon(symbol,metal){const colors={bronze:['#d7a277','#7c4d30'],silver:['#d4e0de','#677a82'],gold:['#f8de91','#a07934']},[hi,lo]=colors[metal]||colors.gold;return `<svg class="trophy-icon" viewBox="0 0 80 84" aria-hidden="true"><path d="M20 16H9v12q0 18 20 18M60 16h11v12q0 18-20 18" fill="none" stroke="${hi}" stroke-width="5"/><path d="M19 10h42v21q0 23-17 27v11h12v5H24v-5h12V58Q19 54 19 31Z" fill="${hi}" stroke="${lo}" stroke-width="2"/><path d="M23 13h6v21l4 12" fill="none" stroke="#fff6d7" stroke-opacity=".75" stroke-width="3"/><rect x="19" y="75" width="42" height="7" rx="2" fill="${lo}"/><text x="40" y="38" text-anchor="middle" font-size="17" font-weight="700" fill="${lo}">${symbol}</text></svg>`;}
