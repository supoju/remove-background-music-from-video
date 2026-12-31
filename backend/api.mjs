const hits=new Map()
const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
export async function api(request,env){
 const url=new URL(request.url),p=url.pathname
 if(p==="/api/auth/config")return json({sign_in_ready:false, unified_broker:true})
 if(p==="/api/auth/me")return json({signedIn:false})
 if(p.startsWith("/api/auth/"))return json({error:"api_key_missing"},503)
 if(p==='/api/pay/status')return json({mode:'setup',keysBound:false,ready:false,products:[],project:env.SHIPSITE_PROJECT_ID})
 if(p==='/api/pay/plan'||p==='/api/usage')return json({plan:'free',tier:'free',ready:false,publicSalesAllowed:false})
 if(p.startsWith('/api/pay/'))return request.method==='GET'?Response.redirect(url.origin+'/pricing/',303):json({error:'sales_disabled'},403)
 if(request.method!=='POST')return json({error:'not_found'},404)
 if(request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)return json({error:'origin'},403)
 if(Number(request.headers.get('content-length'))>16384)return json({error:'size'},413)
 const data=await request.json().catch(()=>null)
 if(!data||JSON.stringify(data).length>16384)return json({error:'invalid'},400)
 const id=crypto.randomUUID().replaceAll('-','').slice(0,16), now=new Date().toISOString(),path=String(data.path||'/').split(/[?#]/)[0].slice(0,200)
 if(p==='/api/_site/contact'){
 const {name='',email,message}=data
 if(typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||typeof message!=='string'||!message.trim())return json({error:'invalid'},400)
 const key=request.headers.get('CF-Connecting-IP'),minute=Math.floor(Date.now()/60000)
 for(const [k,v] of hits)if(v.minute!==minute)hits.delete(k)
 const count=(hits.get(key)?.count||0)+1
 hits.set(key,{minute,count});if(count>5)return json({error:'rate_limit'},429)
 await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES (?,?,?,?)').bind('msg_'+id,path,JSON.stringify({name,email,message}),now).run()
 return json({ok:true,stored:true})
 }
 if(p==='/api/_site/events'){
 if(!/^(page_view|file_selected|file_ready|task_start|task_complete|task_error|cta_click|price_view|paywall_shown|download|export|share|tool_start|tool_complete)$/.test(data.name))return json({error:'invalid_event'},400)
 const props=Object.fromEntries(Object.entries(data.props||{}).filter(([k,v])=>/^(site_version_id|probe|utm_source|utm_medium|utm_campaign|utm_content|tool|operation|capability|reason|error|retry|where|moment|tier|offer|variant|experiment|format|placement|product|duration_ms)$/.test(k)&&['string','number','boolean'].includes(typeof v)&&String(v).length<=150))
 if(data.name==='page_view'&&data.props?.entrance===true)props.entrance=true
 if(request.headers.get('x-shipsite-probe')==='1'||request.headers.has('x-shipsite-qa-visit'))props.probe=1
 await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES (?,?,?,?,?,?)').bind('evt_'+id,data.name,path,JSON.stringify(props),now,'').run()
 return json({ok:true})
 }
 return json({error:'not_found'},404)
}
