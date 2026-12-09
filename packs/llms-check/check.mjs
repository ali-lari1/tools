// Reads /llms.txt and /llms-full.txt of each site and records what is really there.
// node check.mjs > results-YYYY-MM-DD.json   (no dependencies, Node 18+)
const sites = (process.argv[2] ? process.argv[2].split(",") : [
  "stripe.com","docs.stripe.com","docs.anthropic.com","platform.claude.com","platform.openai.com","developers.openai.com",
  "vercel.com","supabase.com","developers.cloudflare.com","shopify.dev","developers.notion.com","linear.app",
  "zapier.com","hubspot.com","intercom.com","twilio.com","resend.com","neon.com","clerk.com","posthog.com",
  "webflow.com","lovable.dev","cursor.com","airtable.com","calendly.com","mailchimp.com","squarespace.com","wix.com"]);
const UA = "Mozilla/5.0 (compatible; llms-check/1.0)";
async function get(url){
  try{
    const r = await fetch(url,{headers:{"user-agent":UA,accept:"text/plain,text/markdown,*/*"},redirect:"follow",signal:AbortSignal.timeout(15000)});
    const ct = r.headers.get("content-type")||"";
    const text = r.ok ? await r.text() : "";
    const isText = r.ok && !/text\/html/i.test(ct) && !/^\s*<(!doctype|html)/i.test(text);
    return {status:r.status, ct, final:r.url, text: isText?text:"", html: r.ok && !isText};
  }catch(e){return {status:0,err:String(e.message||e),text:""}}
}
const out=[];
for(const s of sites){
  const a=await get(`https://${s}/llms.txt`), b=await get(`https://${s}/llms-full.txt`);
  const t=a.text, row={site:s,llms:!!t,status:a.status,html404:!!a.html,bytes:t?Buffer.byteLength(t):0,
    links:t?(t.match(/\]\(https?:[^)]+\)/g)||[]).length:0,
    mdLinks:t?(t.match(/\]\(https?:[^)]+\.md[)#?]/g)||[]).length:0,
    summaryLine:t?/^>\s/m.test(t):false,
    agentInstructions:t?/(\bLLM\b|\bagents?\b|\bAI\b)[^\n]{0,80}(should|must|always|prefer|never|use)/i.test(t.split("\n").slice(0,40).join("\n")):false,
    firstLine:t?t.split("\n").find(l=>l.trim()).slice(0,100):"",
    full:!!b.text,fullBytes:b.text?Buffer.byteLength(b.text):0};
  out.push(row);
}
console.log(JSON.stringify({ran:new Date().toISOString(),results:out},null,1));
