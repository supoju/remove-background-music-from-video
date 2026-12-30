import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans,PlanCard} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'

export default function PrivacyPage({config,content:p}:NativeRouteProps){
const u=uiStringsFor(config.language)
return <><SiteHeader config={config} path="/privacy/"/><main id="main">
<Section level={1} title={p.h1} lead={inline(p.heroText)}><nav className="policy-index">{p.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav></Section>
{p.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i%3===0}>
<div className="ss-detail"><p>{inline(s.body)}</p></div>

</Section>)}
</main><SiteFooter config={config}/></>}