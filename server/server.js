// Zero-dependency Node.js REST API for the Insurance Quote Comparison sample.
const http=require("http"),fs=require("fs"),path=require("path");
const {createStore}=require("../lib/quotes");
const store=createStore();const PORT=process.env.PORT||3022;
function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json"});res.end(JSON.stringify(obj));}
function opts(url){const n=k=>url.searchParams.get(k)?Number(url.searchParams.get(k)):null;
 return {budgetCents:n("budgetCents"),minCoverageCents:n("minCoverageCents"),type:url.searchParams.get("type")||null,
  sort:url.searchParams.get("sort")||"value",targetCoverageCents:n("targetCoverageCents")||50000000,
  asOf:url.searchParams.get("asOf")||undefined};}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://localhost");
 if(req.method==="GET"&&url.pathname==="/api/health")return send(res,200,{ok:true,service:"insurance-quote-comparison"});
 if(req.method==="GET"&&url.pathname==="/api/quotes")return send(res,200,store.list(opts(url)));
 if(req.method==="GET"&&url.pathname==="/api/summary"){const s=store.list(opts(url));const{quotes,...rest}=s;return send(res,200,rest);}
 const m=/^\/api\/quotes\/([\w-]+)$/.exec(url.pathname);
 if(m&&req.method==="GET"){const q=store.get(m[1],opts(url));return q?send(res,200,q):send(res,404,{error:"Quote not found"});}
 if(req.method==="POST"&&url.pathname==="/api/compare"){let body="";req.on("data",c=>body+=c);req.on("end",()=>{
   let input;try{input=body?JSON.parse(body):{};}catch{return send(res,400,{error:"Invalid JSON"});}
   const r=store.compare(input.ids,{targetCoverageCents:input.targetCoverageCents||50000000,asOf:input.asOf});
   return r.errors?send(res,400,r):send(res,200,r);});return;}
 if(req.method==="GET"&&(url.pathname==="/"||url.pathname==="/index.html")){res.writeHead(200,{"Content-Type":"text/html"});return res.end(fs.readFileSync(path.join(__dirname,"..","public","index.html")));}
 return send(res,404,{error:"Not found"});
});
if(require.main===module)server.listen(PORT,()=>console.log(`Insurance Quote Comparison demo at http://localhost:${PORT}`));
module.exports=server;
