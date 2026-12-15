const origin = "https://kamikazzev2.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "content-type,x-lab-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Cache-Control": "no-store",
  "Content-Type": "application/json",
};
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status, headers});
const url = Deno.env.get("SUPABASE_URL")!, serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = (path: string, method = "GET", data?: unknown) => fetch(url + "/rest/v1/" + path, {
  method, body: data === undefined ? undefined : JSON.stringify(data),
  headers: {apikey: serviceKey, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json"},
});
const shape = /^[a-z]+-[hf]:[-A-Za-z0-9_]{1,64}:r[1-9][0-9]{0,5}$/;
const statuses = new Set(["ready", "ok", "fix", "bad"]);
Deno.serve(async (req: Request) => {
  const requestOrigin=req.headers.get("origin");
  if(requestOrigin && requestOrigin !== origin) return reply({error:"Origin refused"},403);
  if(req.method === "OPTIONS") return new Response(null,{status:204,headers});
  if(req.method !== "POST") return reply({error:"Method not allowed"},405);
  const token=req.headers.get("x-lab-token") || "";
  if(!/^[a-f0-9]{64}$/.test(token)) return reply({error:"Access refused"},401);
  try {
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token)))).map(x=>x.toString(16).padStart(2,"0")).join("");
    const authorization=await db("animation_lab_access?select=revoked&revoked=eq.false&token_hash=eq."+hash);
    if(!authorization.ok) return reply({error:"Service unavailable"},503);
    if(!(await authorization.json()).length) return reply({error:"Access refused"},401);
    const raw=await req.text();
    if(raw.length > 200000) return reply({error:"Payload too large"},413);
    let parsed;
    try{parsed=JSON.parse(raw)}catch{return reply({error:"Invalid JSON"},400)}
    if(!Array.isArray(parsed?.rows) || parsed.rows.length > 50 || (parsed.after!=null && (typeof parsed.after!=="string"||!shape.test(parsed.after))))return reply({error:"Invalid batch"},400);
    const rows=[],seen=new Set<string>();
    for(const x of parsed.rows) {
      const k=x?.key, v=x?.value, time=Date.parse(v?.at);
      if(typeof k!=="string" || !shape.test(k) || seen.has(k) || !v || !statuses.has(v.status) || typeof v.note!=="string" ||v.note.length>1600||!Number.isFinite(time)||time>Date.now()+300000)return reply({error:"Invalid review"},400);
      seen.add(k);
      const at=new Date(time).toISOString();
      rows.push({review_key:k,edited_at:at,review:{status:v.status,note:v.note,at}});
    }
    const merged=await db("rpc/stride_lab_merge_image_reviews","POST",{p_hash:hash,p_rows:rows});
    if(!merged.ok) return reply({error:"Sync unavailable"},503);
    if(await merged.json()!==true)return reply({error:"Access refused"},401);
    if(parsed.read===false)return reply({rows:[],next:null});
    const params=new URLSearchParams({select:"review_key,review",token_hash:"eq."+hash,order:"review_key.asc",limit:"501"});
    if(parsed.after)params.set("review_key","gt."+parsed.after);
    const out=await db("stride_lab_image_reviews?"+params);
    if(!out.ok)return reply({error:"Read failed"},503);
    const data=await out.json(), batch=data.slice(0,500);
    return reply({rows:batch.map((x: {review_key:string,review:unknown})=>({key:x.review_key,value:x.review})),next:data.length>500?batch.at(-1)?.review_key:null});
  }catch{return reply({error:"Service unavailable"},503);}
});
