'use client'
import {Header,Footer} from '@/components/Layout'
import {usePathname} from 'next/navigation'
import type {SiteConfig} from '@/lib/site-config'
import {uiStringsFor} from '@/lib/ui-strings'
export function SiteHeader({config,currentPath}:{config:SiteConfig,currentPath?:string,path?:string}){
 const pathname=usePathname(); const path=currentPath??pathname
 const u=uiStringsFor(config.language)
 return <><a className="skip ss-skip" href="#main">{u.skipMain}</a><Header menuLabel={u.siteMenu} brand={<a href="/" className="ss-brand"><img src={config.brandLogo??undefined} width="38" height="38" alt=""/>{config.brandName}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={path===l.href?'page':undefined}>{l.label}</a>)}/></>
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai/">{uiStringsFor(config.language).siteCredit}</a></>}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>
}
