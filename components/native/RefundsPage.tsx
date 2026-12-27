import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans,PlanCard} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'

export default function RefundsPage({config,content:p}:NativeRouteProps){
const u=uiStringsFor(config.language)
return <><SiteHeader config={config} path="/refunds/"/><main id="main">
<Section level={1} title={p.h1} lead={inline(p.heroText)}></Section>
{p.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={inline(s.body)} band={i===1}>

</Section>)}
</main><SiteFooter config={config}/></>}