import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans,PlanCard} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'

export default function PricingPage({config,content:p}:NativeRouteProps){
const u=uiStringsFor(config.language)
return <><SiteHeader config={config} path="/pricing/"/><main id="main">
<Section className="text-display" level={1} title={p.h1} lead={inline(p.heroText)}>{!p.heroText.includes(u.pausedSales)&&<strong>{u.pausedSales}</strong>}</Section>
{p.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={inline(s.body)} band={i%2===0}>
{s.items?.length?<div className="ss-stack">{[0,2].map(start=><Plans key={start}>{s.items!.filter((x,j,all)=>all.findIndex(y=>y.title===x.title)===j).slice(start,start+2).map((x,index)=>{const j=start+index;return <PlanCard key={j} name={x.title} price="" features={s.items!.filter(y=>y.title===x.title).map((y,i,offers)=>{
 const shared=offers.length>1?x.body.match(/\d+ minutes per month,.*$/)?.[0]:undefined
 return shared&&i<offers.length-1?y.body.replace(shared,'').trim():y.body
})} featured={j===0} action={j===0?<a className="ss-primary" href="/">{p.ctas[0].label}</a>:null}/>})}</Plans>)}</div>:null}
{s.table&&<div className="ss-scroll"><table><caption>{s.table.caption}</caption><thead><tr>{s.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{s.table.rows.map((r,j)=><tr key={j}>{r.cells.map((v,k)=><td key={k}>{v}</td>)}</tr>)}</tbody></table></div>}
{s.id==='faq'&&<Faq items={p.faq||[]}/>}
</Section>)}
</main><SiteFooter config={config}/></>}