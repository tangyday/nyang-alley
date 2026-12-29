// Fixed atlas order: retain all v0.48 tiles, append new catalogue entries.
import {SHOP} from './life.js';
const base={gender:['female','male'],expression:6,hair:12,top:8,bottom:7,outfitStyle:4,hat:7,rug:6,bed:6,sofa:7,wall:6,floor:6,tower:3,plant:4,tree:3,table:3,extra:4,pet:6};
export const CARD_ENTRIES=[
 ...Object.entries(base).flatMap(([key,values])=>(Array.isArray(values)?values:Array.from({length:values},(_,i)=>i)).map(v=>[key,v])),
 ['sofa',7],['sofa',8],['plant',4],['rug',6],['hair',12],['hair',13],['hair',14],['shoe',0],['shoe',1],['shoe',2],['shoe',3],['shoe',4],['maleHair',0],
 ...SHOP.filter(item=>item.new&&!item.series&&!(['pearl-hairpin','ribbon-headband','cat-ear-headband'].includes(item.id))).map(item=>[item.key,item.value]),
 ['accessory',0],['hair',15],['hair',16],['hat',10],['hat',11],['hat',12],['garden',0],['garden',1],['garden',2],...SHOP.filter(item=>item.series==='v53').map(item=>[item.key,item.value]),...['foodBowl','waterBowl'].flatMap(k=>[1,2,3].map(v=>[k,v])),...['desk','dining','sink','fridge','coffee'].map(k=>[k,1]),...SHOP.filter(item=>item.series==='v58').map(item=>[item.key,item.value]),['hair',17],['hair',18],...SHOP.filter(item=>item.series==='v60'||item.series==='v66').map(item=>[item.key,item.value])
];
export const CARD_COLS=8,CARD_ROWS=Math.ceil(CARD_ENTRIES.length/CARD_COLS);
