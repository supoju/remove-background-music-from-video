'use client'
import {useState} from 'react'
import type {uiStringsFor} from '@/lib/ui-strings'
export function Message({u}:{u:ReturnType<typeof uiStringsFor>}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState<string>('')
 return <form data-shipsite-contact onSubmit={async e=>{
 e.preventDefault();const f=e.currentTarget;setBusy(true);setStatus('')
 try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(f)),path:location.pathname})});if(!r.ok||!(await r.json()).stored)throw Error();setStatus(u.sentMessage);f.reset()}catch{setStatus(u.sendFailed)}finally{setBusy(false)}
 }}><label>{u.replyAddress}<input type="email" name="email" autoComplete="email" required/></label><label>{u.messageText}<textarea name="message" rows={5} required maxLength={4000}/></label><button className="ss-primary" disabled={busy} aria-busy={busy}>{busy?u.sendingNow:u.sendMessage}</button><p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
}
