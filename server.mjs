import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const PORT=process.env.PORT||8787, KEY=process.env.COINGECKO_API_KEY||'', RPC=process.env.SOLANA_RPC||'https://api.mainnet-beta.solana.com';
const base=KEY?'https://pro-api.coingecko.com/api/v3':'https://api.coingecko.com/api/v3';
async function cg(p){const r=await fetch(base+p,{headers:KEY?{'x-cg-pro-api-key':KEY}:{}});if(!r.ok)throw new Error('CoinGecko '+r.status+' '+p);return r.json()}
async function rpc(method,params){const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error)throw new Error(j.error.message);return j.result}
export function exitScore({value=0,liquidity=0,gt=50,mint=false,freeze=false,change24=0,top10=null}){
 let s=100;const reasons=[];const ratio=liquidity?value/liquidity:1;
 if(ratio>0.25){s-=35;reasons.push('Position is >25% of visible pool liquidity')}
 else if(ratio>0.1){s-=22;reasons.push('Position is >10% of visible pool liquidity')}
 else if(ratio>0.03){s-=10;reasons.push('Position is >3% of visible pool liquidity')}
 if(gt<40){s-=20;reasons.push('Low GT Score')}else if(gt<65){s-=8;reasons.push('Mid GT Score')}
 if(mint){s-=15;reasons.push('Mint authority still active')}
 if(freeze){s-=15;reasons.push('Freeze authority still active')}
 if(top10!=null&&top10>60){s-=12;reasons.push('Top 10 holders control >60% of supply')}
 else if(top10!=null&&top10>40){s-=6;reasons.push('Top 10 holders control >40% of supply')}
 if(change24<-25){s-=10;reasons.push('Down >25% in 24h')}
 s=Math.max(0,Math.min(100,Math.round(s)));
 const trancheCap=liquidity?liquidity*0.02:0;
 const tranches=value&&trancheCap?Math.min(50,Math.max(1,Math.ceil(value/trancheCap))):1;
 return {score:s,verdict:s>=75?'EXITABLE':s>=50?'TRIM IN TRANCHES':'HIGH EXIT RISK',slippagePct:+(Math.min(90,ratio*100*0.7)).toFixed(2),tranches,trancheUsd:+(value/tranches).toFixed(2),reasons};
}
export function mapHolding(a,info={}){
 const h={symbol:a.symbol||info.symbol||'?',name:a.name||info.name||String(a.address||'').slice(0,6),address:a.address||'',value:+(a.value_usd||0),balance:+(a.balance||0),price:+(a.price_usd||0),change24:+(a.h24_price_change_percentage??a.price_change_percentage_24h??0),liquidity:+(a.total_reserve_in_usd??a.pool_liquidity_usd??a.liquidity_usd??0),gt:+(info.gt_score??50),mint:info.mint_authority==='yes',freeze:info.freeze_authority==='yes',top10:info.holders?.distribution_percentage?.top_10!=null?+info.holders.distribution_percentage.top_10:null,holders:info.holders?.count??null};
 return {...h,...exitScore(h)};
}
const demo={demo:true,totalValueUsd:3400,totalHoldings:3,holdings:[
 {symbol:'SOL',name:'Solana',address:'So11111111111111111111111111111111111111112',value:1840,change24:3.2,liquidity:42000000,gt:98,top10:18},
 {symbol:'BONK',name:'Bonk',address:'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',value:620,change24:-8.4,liquidity:3100000,gt:54.5,top10:40.4},
 {symbol:'TAIL',name:'Long Tail Example',address:'11111111111111111111111111111111',value:940,change24:-31,liquidity:4200,gt:31,mint:true,freeze:true,top10:72}]};
async function analyze(wallet){
 if(!wallet||wallet==='demo')return {...demo,holdings:demo.holdings.map(h=>({...h,...exitScore(h)}))};
 const [bal,sol]=await Promise.allSettled([cg(`/onchain/wallets/${encodeURIComponent(wallet)}/balances?networks=solana`),rpc('getBalance',[wallet])]);
 if(bal.status==='rejected')throw new Error('CoinGecko wallet balances failed (Analyst key may be required): '+bal.reason.message);
 const attrs=bal.value?.data?.attributes||{};
 const rows=(attrs.balances||[]).filter(r=>+(r.value_usd||0)>=1).sort((x,y)=>+(y.value_usd||0)-+(x.value_usd||0)).slice(0,12);
 const holdings=[];
 for(const a of rows){let info={};
  if(a.address&&a.token_type!=='native'){try{const i=await cg(`/onchain/networks/solana/tokens/${a.address}/info`);info=i.data?.attributes||{}}catch{}}
  holdings.push(mapHolding(a,info))}
 const atRisk=holdings.filter(h=>h.score<50).reduce((t,h)=>t+h.value,0);
 return {demo:false,wallet,totalValueUsd:+(attrs.total_value_usd||0),totalHoldings:attrs.total_holdings??holdings.length,shown:holdings.length,atRiskUsd:+atRisk.toFixed(2),solLamports:sol.status==='fulfilled'?sol.value?.value:null,holdings};
}
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
export const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');
 if(u.pathname==='/api/analyze'){try{res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(await analyze(u.searchParams.get('wallet'))))}catch(e){res.writeHead(502,{'content-type':'application/json'});res.end(JSON.stringify({error:e.message}))}return}
 const pub=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');
 const f=path.join(pub,u.pathname==='/'?'index.html':u.pathname);
 if(f.startsWith(pub)&&fs.existsSync(f)){res.writeHead(200,{'content-type':mime[path.extname(f)]||'text/plain'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('not found')}
});
if(process.argv[1]===fileURLToPath(import.meta.url))server.listen(PORT,()=>console.log('ExitRadar http://localhost:'+PORT+' key='+(KEY?'set':'demo-mode')));
