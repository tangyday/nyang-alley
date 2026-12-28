export function safeLook(p={}){
 p=p||{};const i=(k,max,d)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:d;
 const migratedTop=Number.isInteger(p.outfit)?[1,0,2][p.outfit]??0:0;
 const migratedColor=Number.isInteger(p.color)?[1,2,3,4,5,6][p.color]??0:0;
 return {gender:p.gender==='male'?'male':'female',hair:i('hair',18,p.gender==='male'?4:1),hairColor:i('hairColor',7,3),top:i('top',14,migratedTop),topColor:i('topColor',7,migratedColor),bottom:i('bottom',6,p.outfit===1&&p.gender!=='male'?3:0),bottomColor:i('bottomColor',7,0),outfitStyle:i('outfitStyle',11,0),hat:i('hat',12,0),hatColor:i('hatColor',7,2),expression:i('expression',5,0),shoe:i('shoe',8,0),shoeColor:i('shoeColor',7,0),accessory:i('accessory',4,0),glasses:i('glasses',3,0)};
}
