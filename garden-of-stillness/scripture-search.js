// Search only the supplied canonical KJV text, entirely on the device.
const normalize=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
// Common, unambiguous English citation abbreviations. The text search itself
// is unchanged; an alias is applied only in a chapter/verse reference.
const groups=[
 'Genesis|gen|ge|gn','Exodus|exod|exo|ex','Leviticus|lev|le|lv','Numbers|num|nu|nm','Deuteronomy|deut|deu|dt','Joshua|josh|jos','Judges|judg|jdg|jg','Ruth|ru','1 Samuel|1 sam|1sa|1 sm','2 Samuel|2 sam|2sa|2 sm','1 Kings|1 kgs|1 ki|1kin','2 Kings|2 kgs|2 ki|2kin','1 Chronicles|1 chron|1 chr|1ch','2 Chronicles|2 chron|2 chr|2ch','Ezra|ezr','Nehemiah|neh|ne','Esther|esth|est','Job|jb','Psalms|psalm|ps|psa|pss','Proverbs|prov|pro|pr','Ecclesiastes|eccles|ecc|eccl','Song of Solomon|song of songs|canticles|song|sos|ss|cant','Isaiah|isa|is','Jeremiah|jer|je','Lamentations|lam|la','Ezekiel|ezek|eze|ezk','Daniel|dan|da|dn','Hosea|hos|ho','Joel|jl','Amos|am','Obadiah|obad|ob','Jonah|jon|jnh','Micah|mic|mi','Nahum|nah|na','Habakkuk|hab|hb','Zephaniah|zeph|zep|zp','Haggai|hag|hg','Zechariah|zech|zec|zc','Malachi|mal|ml','Matthew|matt|mat|mt','Mark|mrk|mk','Luke|luk|lk','John|jhn|jn','Acts|act|ac','Romans|rom|ro|rm','1 Corinthians|1 cor|1co','2 Corinthians|2 cor|2co','Galatians|gal|ga','Ephesians|eph|ep','Philippians|phil|php','Colossians|col','1 Thessalonians|1 thess|1 thes|1 th','2 Thessalonians|2 thess|2 thes|2 th','1 Timothy|1 tim|1 ti','2 Timothy|2 tim|2 ti','Titus|tit','Philemon|philem|phm','Hebrews|heb','James|jas|jm','1 Peter|1 pet|1 pe|1pt','2 Peter|2 pet|2 pe|2pt','1 John|1 jn|1 jhn|1jo','2 John|2 jn|2 jhn|2jo','3 John|3 jn|3 jhn|3jo','Jude|jud','Revelation|rev|re|apocalypse'
];
function citationKey(s){return normalize(s).replace(/\./g,'').replace(/^iii(?=\s|[a-z])/,'3').replace(/^ii(?=\s|[a-z])/,'2').replace(/^i(?=\s|sam|kings|chron|cor|thess|tim|pet|john|jn)/,'1').replace(/\s+/g,'');}
const aliases=new Map(groups.flatMap(g=>{const [name,...abbrev]=g.split('|');return [name,...abbrev].map(x=>[citationKey(x),normalize(name)]);}));
function canonical(s){return aliases.get(citationKey(s))||normalize(s);}
export function parseReference(data,raw){
 // A reading that runs on into a later chapter, such as Luke 1:78 - 2:7.
 const across=/^(.+?[a-z.]\s*\d+)\s*:\s*(\d+)\s*[-–—]\s*(\d+)\s*:\s*(\d+)$/.exec(normalize(raw));
 if(across){const from=parseReference(data,across[1]+':'+across[2]);if(!from)return null;const last=Number(across[3]),end=Number(across[4]),verses=data[from.b]?.c[last-1];if(from.invalid||last<from.c||end<1||!verses||end>verses.length||last===from.c&&end<from.start)return {invalid:true,book:from.book??data[from.b].n,chapter:last};return last===from.c?{...from,end}:{b:from.b,c:from.c,start:from.start,end,endChapter:last};}
 const match=/^(.+?[a-z.])\s*(\d+)(?:\s*:\s*(\d+)(?:\s*[-–—]\s*(\d+))?)?$/.exec(normalize(raw));if(!match)return null;
 const index=data.findIndex(b=>canonical(b.n)===canonical(match[1]));if(index<0)return null;
 const book=data[index],number=Number(match[2]);let chapter=number,first=match[3],last=match[4];
 // A single-chapter book can be cited as Jude 5 or Obadiah 1:5.
 if(book.c.length===1&&!first&&number>1){chapter=1;first=String(number);}
 const verses=book.c[chapter-1],start=first?Number(first):1,end=last?Number(last):first?start:verses?.length;
 if(!verses||!Number.isSafeInteger(start)||start<1||!Number.isSafeInteger(end)||end<start||end>verses.length)return {invalid:true,book:book.n,chapter};
 return {b:index,c:chapter,start,end};
}
export function searchBible(data,raw,{book=-1,whole=false}={}){
 const q=normalize(raw);if(!q)return {kind:'empty',matches:[]};
 const ref=parseReference(data,raw);
 if(ref?.invalid)return {kind:'invalid',matches:[],reference:ref};
 if(ref?.endChapter){const matches=[];for(let c=ref.c;c<=ref.endChapter;c++)data[ref.b].c[c-1].forEach((text,i)=>{if((c>ref.c||i+1>=ref.start)&&(c<ref.endChapter||i+1<=ref.end))matches.push({b:ref.b,c,v:i+1,text});});return {kind:'reference',matches,reference:ref};}
 if(ref){const matches=data[ref.b].c[ref.c-1].slice(ref.start-1,ref.end).map((text,i)=>({b:ref.b,c:ref.c,v:ref.start+i,text}));return {kind:'reference',matches,reference:ref};}
 const literal=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=whole?new RegExp('(?:^|[^a-z0-9])'+literal+'(?:$|[^a-z0-9])','i'):null;
 const matches=[];data.forEach((b,bi)=>{if(book!==-1&&book!==bi)return;b.c.forEach((ch,ci)=>ch.forEach((text,vi)=>{const s=normalize(text);if(re?re.test(s):s.includes(q))matches.push({b:bi,c:ci+1,v:vi+1,text});}));});
 if(matches.length)return {kind:'text',matches};
 // Nothing word for word: try again without minding commas, capitals or the style of an apostrophe.
 const run=spoken(q,whole);if(run)data.forEach((b,bi)=>{if(book!==-1&&book!==bi)return;b.c.forEach((ch,ci)=>ch.forEach((text,vi)=>{run.lastIndex=0;if(run.test(text))matches.push({b:bi,c:ci+1,v:vi+1,text});}));});return {kind:'text',matches};
}
const spoken=(q,whole)=>{const words=normalize(q).replace(/[‘’`]/g,"'").match(/[a-z0-9]+(?:'[a-z]+)*/g);return words&&new RegExp((whole?'(?<![a-z0-9])':'')+words.map(w=>w.replace(/'/g,"['‘’]")).join("[^a-z0-9]+")+(whole?'(?![a-z0-9])':''),'gi');};
// The words that were found, picked out of a verse without changing a letter of it: [text, isMatch] pieces that join back to the verse.
export function foundWords(text,raw,whole=false){const run=spoken(raw,whole);if(!run)return [[text,false]];const out=[];let at=0;for(const m of text.matchAll(run)){if(m.index>at)out.push([text.slice(at,m.index),false]);out.push([m[0],true]);at=m.index+m[0].length;}if(at<text.length)out.push([text.slice(at),false]);return out;}

const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const foundMarkup=(text,raw,whole=false)=>foundWords(text,raw,whole).map(([t,hit])=>hit?'<mark>'+safe(t)+'</mark>':safe(t)).join('');
