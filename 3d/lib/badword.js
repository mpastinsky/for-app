// v677: spoločný pre hlásenia (3d/index.html) a vlastný nápis na oblečení (looks.js)
// filter vulgarizmov (SK/CZ/EN) – normalizuje diakritiku, l33t, opakované písmená aj „k o k o t“
const BAD_SUB=["kurv","kokot","jeb","chuj","zmrd","sracka","srack","posra","zasra","dosra","hovn","hovad","debil","kreten","dement","retard","buzerant","picovin","picus","fuck","fuk","fck","phuck","shit","cunt","bitch","asshol","arsehol","motherf","wank","nigg","negr","whore","twat","bollock","faggot","fagot","dickhead","bullsh","jerkoff"];
const BAD_PRE=["pica","pice","pici","picu","pico","mrd","srac","srat","sral","sran","cock","dick","prdel","cigos","piss","slut","prick","bastard","idiot"];
const BAD_EX=["kkt","ass","arse","damn","wtf","stfu","suka","suki","rit","fag","fags","crap","magor","buzna","cigan","cigani","kreten","vole","kurwa","hajzel","hajzl"];
export function badWord(s){if(!s)return false;const n=s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[*#.\-_]/g,"").replace(/[0134578@$!|]/g,c=>({0:"o",1:"i",3:"e",4:"a",5:"s",7:"t",8:"b","@":"a","$":"s","!":"i","|":"i"})[c]);
  let t=n.split(/[^a-z]+/).filter(Boolean),out=[],run="";for(const w of t){if(w.length===1)run+=w;else{if(run)out.push(run);run="";out.push(w)}}if(run)out.push(run);
  const all=n.replace(/[^a-z]/g,"");const toks=new Set();for(const w of out){toks.add(w);toks.add(w.replace(/(.)\1+/g,"$1"))}
  for(const w of toks){if(BAD_EX.includes(w)||BAD_PRE.some(p=>w.startsWith(p))||BAD_SUB.some(p=>w.includes(p)))return true}
  const allc=all.replace(/(.)\1+/g,"$1");return BAD_SUB.some(p=>p.length>=4&&(all.includes(p)||allc.includes(p)))}
