import test from 'node:test';import assert from 'node:assert';
import {exitScore,mapHolding} from './server.mjs';
test('clean deep holding is exitable',()=>{const r=exitScore({value:100,liquidity:1000000,gt:90});assert.equal(r.verdict,'EXITABLE');assert.equal(r.tranches,1)});
test('trapped tail bag is high risk with tranches',()=>{const r=exitScore({value:940,liquidity:4200,gt:31,mint:true,freeze:true,change24:-31,top10:72});assert.equal(r.verdict,'HIGH EXIT RISK');assert.ok(r.tranches>1)});
test('live CoinGecko field mapping',()=>{const h=mapHolding({symbol:'BONK',name:'Bonk',address:'DezX',value_usd:'620',h24_price_change_percentage:'-8.4',total_reserve_in_usd:'3100000'},{gt_score:54.5,mint_authority:'no',freeze_authority:'no',holders:{count:1015312,distribution_percentage:{top_10:'40.3971'}}});assert.equal(h.change24,-8.4);assert.equal(h.liquidity,3100000);assert.equal(h.mint,false);assert.equal(h.freeze,false);assert.ok(Math.abs(h.top10-40.3971)<1e-9)});
test('active authorities penalised',()=>{const h=mapHolding({value_usd:'10',total_reserve_in_usd:'1000000'},{gt_score:90,mint_authority:'yes',freeze_authority:'yes'});assert.equal(h.mint,true);assert.ok(h.reasons.length>=2)});
