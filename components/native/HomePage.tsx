import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Points,Closing,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Editor} from './Editor'
export default function HomePage({config,content:page}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} path="/"/><main id="main" className="[&_h1]:text-5 [&_.ss-section>.ss-container]:max-w-content [&_.ss-section>.ss-container]:mx-auto"><HeroTool title={page.h1}><Editor u={u}/></HeroTool>
 {page.sections.map((s,i)=>{
   if(s.id==='return') return <Closing key={s.id} id={s.id} title={s.title} line={inline(s.body)} action={<a className="ss-primary" href="#editor">{page.ctas[0].label}</a>}/>
   return <Section id={s.id} title={s.title} lead={inline(s.body)} band={i%2===1} key={s.id}>
     {s.id==='tool'&&<p>{inline(page.heroText)}</p>}
     {(s.steps?.length||s.items?.length)?<Points ordered={!!s.steps} items={(s.steps??s.items??[]).map(item=>({title:item.title,text:inline(item.body)}))}/>:null}
     {s.id==='faq'&&page.faq?.map(q=><details key={q.question}><summary>{q.question}</summary><p>{inline(q.answer)}</p></details>)}
   </Section>
 })}</main><SiteFooter config={config}/></>
}
