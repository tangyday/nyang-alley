// A protected archive and rolling latest list, each limited to 30 notes.
// The actual account and access checks remain in the Durable Object.
export const BOOK_LIMIT=30;
export function appendBookNote(entries,entry){
 const recent=[entry,...entries.filter(e=>e.archived!==true)].sort((a,b)=>b.at-a.at).slice(0,BOOK_LIMIT);
 return [...recent,...entries.filter(e=>e.archived===true)];
}
export function setBookArchived(entries,id,archived,now=Date.now()){
 const note=entries.find(e=>e.id===id);
 if(!note)throw Error('book missing');
 if((note.archived===true)===archived)return entries;
 const count=entries.filter(e=>(e.archived===true)===archived).length;
 if(count>=BOOK_LIMIT)throw Error(archived?'book archive full':'book recent full');
 return entries.map(e=>{
  if(e.id!==id)return e;
  const next={...e,archived};if(archived)next.archivedAt=now;else delete next.archivedAt;
  return next;
 }).sort((a,b)=>b.at-a.at);
}
