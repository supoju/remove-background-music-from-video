import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans,PlanCard} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'

export default function RefundPage({config,content:p}:NativeRouteProps){
const u=uiStringsFor(config.language)
return <><SiteHeader config={config} path="/refund/"/><main id="main">
<Section level={1} title={p.h1} lead={inline(p.heroText)}><a className="ss-primary" href="/contact/">{u.supportLink}</a></Section>
{p.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i===0}>
<div className="ss-detail">{s.id==='refund' ? <ul>{s.body.split(/ (?=A subscription|Refunds:|If a fault)/).map(part=><li key={part}>{inline(part)}</li>)}</ul> : <p>{inline(s.body)}</p>}</div>

</Section>)}
</main><SiteFooter config={config}/></>}