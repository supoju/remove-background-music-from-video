import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Points,Closing,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Editor} from './Editor'
export default function HomePage({config,content:page}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} path="/"/><main id="main"><HeroTool title={page.h1} intro={page.heroText}><Editor u={u}/></HeroTool>
 {page.sections.map((s,i)=><Section id={s.id} title={s.title} lead={s.body} band={i%2===1} key={s.id}>{s.steps&&<Points ordered items={s.steps.map(x=>({title:x.title,text:x.body}))}/>}{s.items&&<Points items={s.items.map(x=>({title:x.title,text:x.body}))}/>}</Section>)}
 <Section title={u.commonQuestions}>{page.faq?.map(q=><details key={q.question}><summary>{q.question}</summary><p>{inline(q.answer)}</p></details>)}<p className="text-small">Last updated: <time dateTime="2026-12-29" itemProp="dateModified">December 29, 2026</time></p></Section>
 <Closing title={page.h1} action={<a className="ss-primary" href="#tool">{page.ctas[0].label}</a>}/></main><SiteFooter config={config}/></>
}
