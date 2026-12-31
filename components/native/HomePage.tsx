import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Points,Closing,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Editor} from './Editor'
export default function HomePage({config,content:page}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} path="/"/><main id="main" className="[&_h1]:text-5 [&_.ss-section>.ss-container]:max-w-content [&_.ss-section>.ss-container]:mx-auto"><HeroTool title={page.h1} intro={page.heroText}><Editor u={u}/></HeroTool>
 {page.sections.map((s,i)=>{
   if(s.id==='return') return null
   const points=!(s.steps?.length || s.items?.length) ? null : <div className="ss-scroll"><table><tbody>{(s.steps??s.items??[]).map((x,index)=>(
    <tr key={x.title}><td><strong>{s.steps && `${index+1}. `}{x.title}</strong><br/>{inline(x.body)}</td></tr>
   ))}</tbody></table></div>
   if(['toast','scenes','playback'].includes(s.id)) return null
   return <Section id={s.id} title={s.title} lead={s.body} band={i%2===1} key={s.id}>
     {points}
     {s.id==='workflow'&&<a href="#faq">{u.commonQuestions}</a>}
     {s.id==='faq'&&page.sections.filter(x=>['toast','scenes','playback'].includes(x.id)).map(x=>
       <details id={x.id} key={x.id}><summary>{x.title}</summary><p>{x.body}</p>
         {x.id==='toast'&&<div className="ss-detail"><img src="/images/overlap.png" width={800} height={220} alt="Two bands overlap at the end of a phrase."/></div>}
         <Points ordered={!!x.steps} items={(x.steps??x.items??[]).map(item=>({title:item.title,text:item.body}))}/>
       </details>)}
   </Section>
 })}
 <Section title={u.commonQuestions}><div className="ss-scroll"><table><tbody>{page.faq?.map(q=><tr key={q.question}><td><details><summary>{q.question}</summary><p>{inline(q.answer)}</p></details></td></tr>)}</tbody></table></div><p className="text-small">Last updated: <time dateTime="2026-12-29" itemProp="dateModified">December 29, 2026</time></p></Section>
 <Closing id="return" title={page.sections.find(s=>s.id==='return')?.title} action={<a className="ss-primary" href={page.ctas[0].href}>{page.ctas[0].label}</a>}/></main><SiteFooter config={config}/></>
}
