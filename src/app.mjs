import {parsePrices,comparePrices,exportCSV} from "./compare.mjs";
const $=id=>document.getElementById(id);
const labels={added:"Добавлен",removed:"Удалён",changed:"Изменён",unchanged:"Без изменений"};
let rows=[];
const money=n=>n==null?"—":(n/100).toLocaleString("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2});
function render(){
  const body=$("body");body.replaceChildren();
  for(const r of rows.filter(r=>$("filter").value==="all"||r.status===$("filter").value)){
    const tr=document.createElement("tr");
    for(const v of [r.sku,r.name,labels[r.status],money(r.before),money(r.after),money(r.delta)]){
      const td=document.createElement("td");td.textContent=v;tr.append(td);
    }body.append(tr);
  }
}
function show(a,b){
  rows=comparePrices(parsePrices(a),parsePrices(b));$("error").textContent="";
  $("results").hidden=false;$("download").disabled=false;$("filter").value="all";
  $("summary").textContent=Object.entries(labels).map(([k,v])=>v+": "+rows.filter(r=>r.status===k).length).join(" · ");render();
}
function fail(e){rows=[];$("results").hidden=true;$("download").disabled=true;$("error").textContent=e.message;}
$("run").onclick=async()=>{try{const a=$("before").files[0],b=$("after").files[0];if(!a||!b)throw Error("Выберите оба файла");show(await a.text(),await b.text());}catch(e){fail(e);}};
$("demo").onclick=()=>show("sku,name,price\nA1,Плёнка,100\nA2,Коробка,30\nA3,Лента,15","sku,name,price\nA1,Плёнка,110\nA3,Лента,15\nA4,Пакет,20");
$("filter").onchange=render;
$("download").onclick=()=>{const url=URL.createObjectURL(new Blob(["\uFEFF",exportCSV(rows)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="quotediff.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
