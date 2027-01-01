export function parseCSV(input) {
  const s = String(input).replace(/^\uFEFF/, "");
  if (!s.trim()) return [];
  const first = s.split(/\r?\n/, 1)[0];
  const count = d => { let n=0,q=false; for(let i=0;i<first.length;i++){ if(first[i]==='"'){if(q&&first[i+1]==='"')i++;else q=!q;} else if(!q&&first[i]===d)n++; } return n; };
  const d=[",",";","\t"].sort((a,b)=>count(b)-count(a))[0];
  const rows=[]; let row=[],field="",q=false,closed=false;
  const endField=()=>{row.push(field);field="";closed=false;};
  const endRow=()=>{endField();if(row.some(x=>x.trim()))rows.push(row);row=[];};
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(q){if(c==='"'&&s[i+1]==='"'){field+='"';i++;}else if(c==='"'){q=false;closed=true;}else field+=c;}
    else if(c===d)endField();
    else if(c==="\n"||c==="\r"){if(c==="\r"&&s[i+1]==="\n")i++;endRow();}
    else if(c==='"'){if(field||closed)throw Error("Unexpected quote in CSV");q=true;}
    else {if(closed&&c.trim())throw Error("Unexpected text after quote");if(!closed)field+=c;}
  }
  if(q)throw Error("Unclosed quote in CSV");
  if(field||row.length||closed)endRow();
  return rows;
}
export function parsePrices(text){
  const rows=parseCSV(text);if(!rows.length)throw Error("Empty CSV");
  const h=rows.shift().map(x=>x.trim().toLowerCase());
  const col=names=>h.findIndex(x=>names.includes(x));
  const si=col(["sku","артикул","код"]),pi=col(["price","цена"]),ni=col(["name","название","товар"]);
  if(si<0||pi<0)throw Error("Required columns: sku and price");
  const out=new Map();
  rows.forEach((r,i)=>{
    const sku=(r[si]||"").trim(),raw=(r[pi]||"").trim().replace(",",".");
    if(!sku||!/^\d+(\.\d{1,2})?$/.test(raw))throw Error("Invalid SKU or price at row "+(i+2));
    const cents=Math.round(Number(raw)*100),key=sku.toLowerCase();
    if(!Number.isSafeInteger(cents))throw Error("Price too large");
    if(out.has(key))throw Error("Duplicate SKU: "+sku);
    out.set(key,{sku,name:ni<0?"":(r[ni]||"").trim(),cents});
  });return out;
}
export function comparePrices(before,after){
  return [...new Set([...before.keys(),...after.keys()])].sort().map(k=>{
    const a=before.get(k),b=after.get(k);
    return {sku:(b||a).sku,name:(b||a).name,status:!a?"added":!b?"removed":a.cents===b.cents?"unchanged":"changed",
      before:a?.cents??null,after:b?.cents??null,delta:a&&b?b.cents-a.cents:null};
  });
}
export function exportCSV(rows){
  const escape=v=>{let s=v==null?"":String(v);if(typeof v==="string"&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const lines=[["sku","name","status","before","after","delta"]];
  for(const r of rows)lines.push([r.sku,r.name,r.status,...[r.before,r.after,r.delta].map(x=>x==null?null:x/100)]);
  return lines.map(r=>r.map(escape).join(",")).join("\r\n");
}
