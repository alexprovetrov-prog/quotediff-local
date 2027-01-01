import test from "node:test";
import assert from "node:assert/strict";
import {parseCSV,parsePrices,comparePrices,exportCSV} from "../src/compare.mjs";
test("quoted fields and BOM",()=>assert.deepEqual(parseCSV('\uFEFFsku;name;price\r\nA;"a; ""b""";12,50'),[["sku","name","price"],["A",'a; "b"',"12,50"]]));
test("multiline fields",()=>assert.deepEqual(parseCSV('sku,name,price\nA,"two\nlines",1'),[["sku","name","price"],["A","two\nlines","1"]]));
test("Russian headers",()=>assert.equal(parsePrices("Артикул;Цена\nABC;12,50").get("abc").cents,1250));
test("invalid and duplicate input",()=>{assert.throws(()=>parsePrices("sku,price\nA,1\na,2"),/Duplicate/);assert.throws(()=>parsePrices("sku,price\nA,-1"),/Invalid/);assert.throws(()=>parseCSV('a,b\n"oops'),/Unclosed/);});
test("classifications and cents",()=>{const r=comparePrices(parsePrices("sku,price\nA,1\nB,2\nC,3"),parsePrices("sku,price\nA,1.25\nC,3\nD,4"));assert.deepEqual(r.map(x=>x.status),["changed","removed","unchanged","added"]);assert.equal(r[0].delta,25);assert.equal(r[1].delta,null);});
test("spreadsheet formula protection",()=>{const s=exportCSV([{sku:"=1+1",name:'a"b',status:"changed",before:100,after:50,delta:-50}]);assert.ok(s.includes('"\'=1+1"'));assert.ok(s.includes('"a""b"'));assert.ok(s.includes('"-0.5"'));});
