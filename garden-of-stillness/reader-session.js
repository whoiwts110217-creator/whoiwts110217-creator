// Last reading location is a convenience, not a bookmark or a measure of faith.
export function validReadingPlace(value){
 if(!value||!Number.isInteger(value.book)||value.book<0||value.book>=66||!Number.isInteger(value.chapter)||value.chapter<1||!Number.isInteger(value.page)||value.page<0)return null;
 return {book:value.book,chapter:value.chapter,page:value.page};
}
export function createPanelEpoch(){
 let serial=0;
 return {open(){return ++serial;},close(){serial++;},current(token){return token===serial;}};
}

export const VERSES_PER_PAGE=12;
// The initial asset must genuinely be all 66 canonical volumes, rather than
// a partial file that just happens to have 66 top-level entries.
export function validScriptureLibrary(data,names){
 if(!Array.isArray(data)||data.length!==66||names.length!==66)return false;
 let chapters=0,verses=0;
 for(let i=0;i<66;i++){const b=data[i];if(b?.n!==names[i]||!Array.isArray(b.c)||!b.c.length)return false;
  chapters+=b.c.length;
  for(const ch of b.c){if(!Array.isArray(ch)||!ch.length||ch.some(v=>typeof v!=='string'||!v.trim()))return false;verses+=ch.length;}
 }
 return chapters===1189&&verses===31102;
}
export function verseReadingPlace(data,book,chapter,verse){
 if(!Number.isInteger(book)||!Number.isInteger(chapter)||!Number.isInteger(verse)||verse<1||!data?.[book]?.c?.[chapter-1]?.[verse-1])return null;
 return {book,chapter,page:Math.floor((verse-1)/VERSES_PER_PAGE),verse};
}
