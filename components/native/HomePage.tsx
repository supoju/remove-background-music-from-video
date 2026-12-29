import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Points,Closing,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Editor} from './Editor'
export default function HomePage({config,content:page}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} path="/"/><main id="main"><HeroTool title={page.h1} intro={page.heroText}><Editor u={u}/></HeroTool>
 {page.sections.filter(s=>['tool','workflow','limitations'].includes(s.id)).map(s=>
   <Section id={s.id} title={s.title} lead={s.body} band={s.id==='workflow'} key={s.id}>
     {(s.steps||s.items)&&<Points ordered={!!s.steps} items={(s.steps||s.items||[]).map(x=>({title:x.title,text:x.body}))}/>}
     {s.id==='workflow'&&<a href="#faq">{u.commonQuestions}</a>}
   </Section>)}
 {page.sections.filter(s=>s.id==='faq').map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body}>
   {page.sections.filter(x=>['toast','scenes','playback'].includes(x.id)).map(x=>
     <details key={x.id} id={x.id}><summary>{x.title}</summary><p>{inline(x.body)}</p>
       <Points ordered={!!x.steps} items={(x.steps||x.items||[]).map(y=>({title:y.title,text:y.body}))}/>
     </details>)}
   {page.faq?.map(q=><details key={q.question}><summary>{q.question}</summary><p>{inline(q.answer)}</p></details>)}<p className="text-small">Last updated: <time dateTime="2026-12-29" itemProp="dateModified">December 29, 2026</time></p></Section>)}
 {page.sections.filter(s=>s.id==='return').map(s=><Closing key={s.id} id={s.id} title={s.body} action={<a className="ss-primary" href="#editor">{page.ctas[0].label}</a>}/>)} </main><SiteFooter config={config}/></>
}
