'use client'
import {useEffect,useState,useRef} from 'react'
import {ToolFrame} from '@/components/Layout'
import type {UiStrings} from '@/lib/ui-strings'
import {inspect,encode,mix} from './movie'
import {separate,type Result} from './engine'
import Monitor from './Monitor'
function Waves(){return <svg className="waves" viewBox="0 0 1000 360" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">{Array.from({length:24},(_,i)=>['','translate(1000 360) rotate(180)'].map(t=><path key={i+t} transform={t} d={`M0 ${65+i*8} C100 ${340-i*13} 113 ${-35+i*16} 238 180 S288 181 306 180`}/>))}</svg>}
const defaults=[100,0,100]
export function Editor({u}:{u:UiStrings}){
 const [clip,setClip]=useState<{file:Blob,url:string,duration:number}>(),[result,setResult]=useState<Result>(),[levels,setLevels]=useState(defaults),[range,setRange]=useState(['0','30']),[drag,setDrag]=useState(false),[err,error]=useState(''),[job,update]=useState<{stage:string,pct:number}>(),[download,setDownload]=useState('')
 const [queued,setQueued]=useState(false), exportRequested=useRef(false)
 const picker=useRef<HTMLInputElement>(null),video=useRef<HTMLVideoElement>(null),abort=useRef<AbortController|null>(null)
 useEffect(()=>()=>{if(clip)URL.revokeObjectURL(clip.url)},[clip]);useEffect(()=>()=>{if(download)URL.revokeObjectURL(download)},[download])
 const pending=useRef(0),[demo,setDemo]=useState(false)
 async function choose(file?:Blob,example=false){if(!file||job)return
 pending.current++;setSampleStatus('');setDemo(example)
 error('');update({stage:u.reading,pct:1});try{const duration=await inspect(file);setClip({file,url:URL.createObjectURL(file),duration});setRange(['0',String(Math.min(30,duration))]);setLevels(defaults);setResult(undefined);setDownload('')}catch(e){error(e instanceof Error&&e.message==='audio'?u.noAudio:u.badVideo)}finally{update(undefined)}}
 const [start,end]=range.map(Number)
 async function run(){if(!clip||job)return
 if(!range.every(Boolean)||!(start>=0&&end>start&&end<=clip.duration+.001&&end-start<=60))return error(u.invalidRange)
 error('');const controller=abort.current=new AbortController()
 let next:Result
 try{
  next=await separate(clip.file,start,end,controller.signal,(name,pct)=>update({stage:u[name],pct}))
  controller.signal.throwIfAborted()
 }catch(e){
  if(!controller.signal.aborted)error(e instanceof Error&&e.message==='load'?u.loadError:u.processError)
  exportRequested.current=false
  update(undefined)
  return
 }finally{setQueued(false);abort.current=null}
 setResult(next);setDownload('')
 if(exportRequested.current){
  exportRequested.current=false
  await save(next)
 }else update(undefined)
 }
 async function save(current:Result){if(!clip)return
 error('');update({stage:u.encoding,pct:2})
 try{
  const blob=await encode(clip.file,mix(current.parts,levels),fraction=>update({stage:u.encoding,pct:Math.max(2,Math.round(fraction*100))}))
  const link=document.createElement('a')
  const url=URL.createObjectURL(blob)
  try{
   link.href=url
   link.download='dialogue.mp4'
   link.dataset.shipsiteExport='mp4'
   document.body.append(link)
   link.click()
   setDownload(url)
  }catch(e){URL.revokeObjectURL(url);throw e}finally{link.remove()}
 }catch(e){error(e instanceof Error&&e.message==='encoderLoad'?u.encoderLoad:u.exportError)}
 finally{update(undefined)}
 }
 function adjust(next:number[]){setLevels(next);setDownload('')}
 const [sampleStatus,setSampleStatus]=useState('')
 async function sample(){const token=++pending.current;setSampleStatus('loading');try{const response=await fetch('/address.mp4');if(!response.ok)throw Error();const blob=await response.blob();if(!picker.current||pending.current!==token)return;await choose(blob,true);document.getElementById('editor')?.scrollIntoView()}catch{if(token===pending.current)setSampleStatus('error')}}
 return <><ToolFrame state={job?'working':err?'error':result?'result':'idle'} error={err?'media':undefined} id="editor" label={u.splitting} className="studio"><div data-shipsite-sample={demo?"address":undefined} data-capability="dialogue" data-operation="separate" data-tool="dialogue" className="ss-stack" data-state={job?'working':err?'error':result?'result':'idle'}>
 <input hidden id="source-video" ref={picker} type="file" accept="video/mp4,.mp4" aria-label={u.chooseVideo} data-tool-input="clip" onChange={e=>{choose(e.target.files?.[0]);e.target.value=''}}/>
 {!clip?<><div className={'ss-drop ss-dropzone stage'+(drag?' over':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);choose(e.dataTransfer.files[0])}} onClick={()=>picker.current?.click()}><Waves/><button type="button" onClick={e=>{e.stopPropagation();picker.current?.click()}} className="ss-primary" aria-disabled={!!job}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V3M5 10l7-7 7 7M3 15v6h18v-6"/></svg>{u.chooseVideo}</button><label htmlFor="source-video" onClick={e=>e.stopPropagation()}>{u.dropMP4}</label></div><p className="text-small">{u.freeHint}</p></>:<><div className="ss-repel"><strong>{clip.file instanceof File?clip.file.name:"address.mp4"}</strong><button disabled={!!job} onClick={()=>picker.current?.click()}>{u.replaceVideo}</button></div>
 <Monitor onAdjust={run} processing={!!job && !!abort.current} key={clip.url} video={video} url={clip.url} duration={clip.duration} result={result} levels={levels} t={u} onError={()=>error(u.playFailure)}/>
 {!job&&!result&&<><div className="ss-fields" data-columns="2">{[u.startTime,u.endTime].map((name,i)=>{function change(value:string){setRange(range.map((v,j)=>j===i?value:v))}return <div key={name}><label className="ss-field">{name}<input type="number" step="any" min="0" max={clip.duration} data-tool-input={i?'end':'start'} value={range[i]} onChange={e=>change(e.target.value)}/></label><button className="quiet" onClick={()=>change(String(video.current?.currentTime||0))}>{i?u.markEnd:u.markStart}</button></div>})}</div><button data-jtbd-action="separate" data-tool-run className="ss-primary" onClick={run}>{u.separateNow}</button></>}
 {result&&<div className="ss-stack" data-tool-output="preview"><details><summary>{u.moreMix}</summary>{[u.dialogueLevel,u.musicLevel,u.effectsLevel].map((name,i)=><label className="level" key={name}>{name}<input type="range" disabled={!!job} min="0" max="100" data-tool-input={['speech','music','effects'][i]} value={levels[i]} onChange={e=>adjust(levels.map((v,j)=>i===j?Number(e.target.value):v))}/><output>{levels[i]}%</output></label>)}<div className="ss-cluster"><button disabled={!!job} onClick={()=>adjust(defaults)}>{u.suppress}</button><button disabled={!!job} onClick={()=>adjust([100,100,100])}>{u.restore}</button></div></details>{!job&&<>{download?<a href={download} download="dialogue.mp4" className="ss-primary">{u.downloadMP4}</a>:<button className="ss-primary" onClick={async()=>{await save(result)}}>{u.exportMP4}</button>}<button className="quiet" onClick={()=>{setDownload('');setResult(undefined)}}>{u.changeRange}</button></>}</div>}</>}
 {job&&<div className="ss-stack"><strong>{job.stage} {job.pct}%</strong><progress aria-label={job.stage} max={100} value={job.pct} role="progressbar" aria-valuenow={job.pct}/>{abort.current&&<>{queued?<p role="status">{u.exportQueued}</p>:<button className="ss-primary" onClick={()=>{exportRequested.current=true;setQueued(true)}}>{u.exportMP4}</button>}<button onClick={()=>abort.current?.abort()}>{u.cancelJob}</button></>}</div>}{err&&<p role="alert">{err}</p>}{!clip&&!job&&<section className="listenPair" data-shipsite-sample="address"><h2>{u.sampleTitle}</h2><div>{['/address.mp4','/address-clean.mp4'].map((src,i)=><figure key={src}><figcaption>{i?u.adjusted:u.original}</figcaption><audio preload="none" controls src={src} aria-label={i?u.adjusted:u.original} onPlay={e=>{const current=e.currentTarget;current.closest('section')?.querySelectorAll('audio').forEach(a=>{if(a!==current)a.pause()})}}/></figure>)}</div><button className="quiet" data-shipsite-example onClick={sample} disabled={sampleStatus==='loading'}>{u.trySample}</button>{sampleStatus==='error'&&<p role="alert">{u.sampleError}</p>}</section>}{(!clip||demo)&&<p data-shipsite-example-credit><a href="https://github.com/ggerganov/whisper.cpp/blob/master/samples/jfk.wav">{u.sampleCredit}</a></p>}</div></ToolFrame></>
}
