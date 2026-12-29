import test from "node:test";
import assert from "node:assert/strict";
import { toCents, lineCents, fromCents, calculateMilestoneCents, calculateQuotationCents } from "../lib/quotation-math.js";

test("converts monetary decimal strings to exact cents",()=>{
 assert.equal(toCents("1250.05"),125005n);
 assert.equal(fromCents(125005n),"1250.05");
});
test("rounds fractional quantities to the nearest cent",()=>{
 assert.equal(lineCents("1.250","100.00"),12500n);
 assert.equal(lineCents("0.333","10.00"),333n);
 assert.equal(lineCents("0.001","0.50"),0n);
});
test("quotation totals use exact integer arithmetic",()=>{
 const result=calculateQuotationCents([{quantity:"2",unitPrice:"125.50"},{quantity:"1.5",unitPrice:"20.00"}],"10.00","16.00");
 assert.deepEqual(result,{subtotal:28175n,discount:1000n,tax:1600n,total:28775n});
});
test("discount cannot exceed the subtotal",()=>{
 assert.throws(()=>calculateQuotationCents([{quantity:"1",unitPrice:"10.00"}],"10.01","0"),/Discount cannot exceed subtotal/);
});
test("50/30/20 milestones always reconcile exactly to the quotation total",()=>{
 for(const total of [0n,1n,2n,99n,100n,101n,999999n]){
  const parts=calculateMilestoneCents(total);
  assert.equal(parts.reduce((sum,value)=>sum+value,0n),total);
  assert.equal(parts[2],total-parts[0]-parts[1]);
 }
});
test("invalid negative and malformed values are rejected",()=>{
 assert.throws(()=>toCents("-1.00"),/Invalid monetary amount/);
 assert.throws(()=>lineCents("0","1.00"),/Invalid quantity/);
 assert.throws(()=>fromCents(-1n),/non-negative/);
});
