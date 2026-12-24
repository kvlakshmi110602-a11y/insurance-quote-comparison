// Insurance Quote Comparison Tool — pure logic, sample data only.
// Money is integer cents. Quotes are invented; not real offers or advice.
const SAMPLE_QUOTES=[
 {id:"Q-101",carrier:"Sample Mutual A",product:"Term Life 20",type:"term",coverageCents:50000000,termYears:20,monthlyPremiumCents:4250,annualFeeCents:6000,rating:5,riders:["waiver","child"],convertible:true,renewable:true,underwriting:"Preferred sample",expires:"2027-01-15"},
 {id:"Q-102",carrier:"Sample Mutual B",product:"Term Life 20 Value",type:"term",coverageCents:50000000,termYears:20,monthlyPremiumCents:3890,annualFeeCents:0,rating:4,riders:["waiver"],convertible:false,renewable:true,underwriting:"Standard sample",expires:"2026-12-30"},
 {id:"Q-103",carrier:"Sample Life C",product:"Term Life 30",type:"term",coverageCents:75000000,termYears:30,monthlyPremiumCents:6840,annualFeeCents:6000,rating:5,riders:["waiver","child","accidental"],convertible:true,renewable:true,underwriting:"Preferred sample",expires:"2027-02-01"},
 {id:"Q-104",carrier:"Sample Life D",product:"Term Life 10 Starter",type:"term",coverageCents:25000000,termYears:10,monthlyPremiumCents:1875,annualFeeCents:3600,rating:3,riders:[],convertible:false,renewable:false,underwriting:"Standard sample",expires:"2026-12-27"},
 {id:"Q-105",carrier:"Sample Assurance E",product:"Whole Life Sample",type:"whole",coverageCents:25000000,termYears:null,monthlyPremiumCents:14200,annualFeeCents:12000,rating:4,riders:["waiver","paid-up"],convertible:false,renewable:true,underwriting:"Preferred sample",expires:"2027-01-20"},
 {id:"Q-106",carrier:"Sample Mutual A",product:"Term Life 20 Plus",type:"term",coverageCents:100000000,termYears:20,monthlyPremiumCents:7980,annualFeeCents:6000,rating:5,riders:["waiver","child","accidental","living-benefit"],convertible:true,renewable:true,underwriting:"Preferred sample",expires:"2027-01-15"},
 {id:"Q-107",carrier:"Sample Life F",product:"Term Life 15",type:"term",coverageCents:40000000,termYears:15,monthlyPremiumCents:3310,annualFeeCents:4800,rating:4,riders:["child"],convertible:true,renewable:false,underwriting:"Standard sample",expires:"2026-12-25"},
 {id:"Q-108",carrier:"Sample Assurance G",product:"Term Life 20 Budget",type:"term",coverageCents:30000000,termYears:20,monthlyPremiumCents:2740,annualFeeCents:0,rating:3,riders:[],convertible:false,renewable:true,underwriting:"Standard sample",expires:"2027-03-01"},
];
const DAY=86400000;
function annualCostCents(q){return q.monthlyPremiumCents*12+q.annualFeeCents;}
// Cost per $1,000 of coverage per year, in cents (rounded).
function costPerThousandCents(q){return Math.round(annualCostCents(q)/(q.coverageCents/100000));}
function totalTermCostCents(q){return q.termYears?annualCostCents(q)*q.termYears:null;}
function daysUntil(date,asOf){return Math.round((Date.parse(date)-Date.parse(asOf))/DAY);}

function analyzeQuote(q,{targetCoverageCents=50000000,asOf="2026-12-24"}={}){
 const annual=annualCostCents(q),perK=costPerThousandCents(q);
 const coverageRatio=q.coverageCents/targetCoverageCents;
 const expiryDays=daysUntil(q.expires,asOf);
 // Transparent value score 0-100: cost efficiency 40, coverage vs target 25,
 // sample rating 15, features (riders/convertible/renewable) 20.
 const costScore=Math.max(0,Math.min(40,Math.round(40-(perK-80)/8)));
 const coverageScore=Math.round(25*Math.min(1,coverageRatio));
 const ratingScore=q.rating*3;
 const featureScore=Math.min(20,q.riders.length*3+(q.convertible?4:0)+(q.renewable?4:0));
 const valueScore=costScore+coverageScore+ratingScore+featureScore;
 const warnings=[];
 if(coverageRatio<1)warnings.push(`Coverage is ${Math.round((1-coverageRatio)*100)}% below the target.`);
 if(expiryDays<0)warnings.push("Quote expiry date has passed in this sample.");
 else if(expiryDays<=7)warnings.push(`Quote expires in ${expiryDays} day(s) in this sample.`);
 if(!q.convertible&&q.type==="term")warnings.push("No conversion option in this sample quote.");
 const reasons=[
  `Costs $${(perK/100).toFixed(2)} per $1,000 of coverage per year.`,
  coverageRatio>=1?"Meets or exceeds the target coverage.":`Covers ${Math.round(coverageRatio*100)}% of the target coverage.`,
  `${q.riders.length} rider(s)${q.convertible?", convertible":""}${q.renewable?", renewable":""}.`,
 ];
 return {...q,annualCostCents:annual,costPerThousandCents:perK,totalTermCostCents:totalTermCostCents(q),
  coverageRatio:Math.round(coverageRatio*100)/100,expiryDays,valueScore,
  scoreBreakdown:{costScore,coverageScore,ratingScore,featureScore},warnings,reasons};
}

function listQuotes({budgetCents=null,minCoverageCents=null,type=null,sort="value",targetCoverageCents=50000000,asOf="2026-12-24"}={},quotes=SAMPLE_QUOTES){
 let rows=quotes.map(q=>analyzeQuote(q,{targetCoverageCents,asOf}));
 if(budgetCents!=null)rows=rows.filter(r=>r.monthlyPremiumCents<=budgetCents);
 if(minCoverageCents!=null)rows=rows.filter(r=>r.coverageCents>=minCoverageCents);
 if(type)rows=rows.filter(r=>r.type===type);
 const sorts={value:(a,b)=>b.valueScore-a.valueScore||a.costPerThousandCents-b.costPerThousandCents,
  cheapest:(a,b)=>a.monthlyPremiumCents-b.monthlyPremiumCents,
  costPerThousand:(a,b)=>a.costPerThousandCents-b.costPerThousandCents,
  coverage:(a,b)=>b.coverageCents-a.coverageCents};
 rows.sort(sorts[sort]||sorts.value);
 const all=quotes.map(q=>analyzeQuote(q,{targetCoverageCents,asOf}));
 const bestValue=[...all].sort(sorts.value)[0]||null;
 const cheapest=[...all].sort(sorts.cheapest)[0]||null;
 const mostCoverage=[...all].sort(sorts.coverage)[0]||null;
 return {asOf,targetCoverageCents,count:rows.length,quotes:rows,
  highlights:{bestValueId:bestValue&&bestValue.id,cheapestId:cheapest&&cheapest.id,mostCoverageId:mostCoverage&&mostCoverage.id},
  expiringSoon:all.filter(r=>r.expiryDays>=0&&r.expiryDays<=7).map(r=>r.id)};
}

function compareQuotes(ids,{targetCoverageCents=50000000,asOf="2026-12-24"}={},quotes=SAMPLE_QUOTES){
 if(!Array.isArray(ids)||ids.length<2)return{errors:{ids:"Select at least two quote ids to compare."}};
 if(ids.length>4)return{errors:{ids:"Compare at most four quotes at a time."}};
 const found=ids.map(id=>quotes.find(q=>q.id===id));
 if(found.some(q=>!q))return{errors:{ids:"One or more quote ids were not found."}};
 const rows=found.map(q=>analyzeQuote(q,{targetCoverageCents,asOf}));
 const cheapestAnnual=Math.min(...rows.map(r=>r.annualCostCents));
 const bestScore=Math.max(...rows.map(r=>r.valueScore));
 return {quotes:rows.map(r=>({...r,annualDeltaVsCheapestCents:r.annualCostCents-cheapestAnnual,
   isBestValue:r.valueScore===bestScore,isCheapest:r.annualCostCents===cheapestAnnual})),
  recommendation:rows.find(r=>r.valueScore===bestScore).id,
  note:"Recommendation is the highest transparent value score in this sample, not financial advice."};
}
function createStore(quotes=SAMPLE_QUOTES){
 return {list:(opts)=>listQuotes(opts,quotes),
  get:(id,opts)=>{const q=quotes.find(x=>x.id===id);return q?analyzeQuote(q,opts):null;},
  compare:(ids,opts)=>compareQuotes(ids,opts,quotes)};
}
module.exports={SAMPLE_QUOTES,annualCostCents,costPerThousandCents,totalTermCostCents,analyzeQuote,listQuotes,compareQuotes,createStore};
