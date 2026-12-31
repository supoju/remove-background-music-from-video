'use client'
import {useEffect,useRef,useState,useMemo,type RefObject} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
import {mix} from './movie'
import type {Result} from './engine'
const stamp=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function Wave({audio}:{audio:AudioBuffer}){
 const path=useMemo(()=>{
 const pcm=audio.getChannelData(0), step=pcm.length/180
 let path=''
 for(let i=0;i<180;i++){
 let peak=0
 for(let j=Math.floor(i*step);j<(i+1)*step;j++)peak=Math.max(peak,Math.abs(pcm[j]||0))
 const h=1+43*Math.sqrt(peak)
 path+=`M${2+i*5} ${47-h}v${h*2}`
 }
 return path
 },[audio])
 return <svg aria-hidden="true" width="100%" height="62" viewBox="0 0 900 94" preserveAspectRatio="none"><path stroke="currentColor" strokeWidth="3" d={path}/></svg>
}
export default function Monitor({onAdjust,processing,t,url,video,result,levels,duration,onError}:{onAdjust:()=>void,processing:boolean,t:UiStrings,url:string,video:RefObject<HTMLVideoElement|null>,result?:Result,levels:number[],duration:number,onError:()=>void}){
 const [choice,setChoice]=useState<number>(),[playing,setPlaying]=useState(false),[time,setTime]=useState(0)
 const ctx=useRef<AudioContext|null>(null),source=useRef<AudioBufferSourceNode|null>(null)
 const mode=result?(choice??1):processing && choice===1?1:0
 const pending=mode===1&&!result
 const audio=useMemo(()=>result?mode===0?mix([result.original,result.original,result.original],[100,0,0]):mix(result.parts,levels,mode===2?result.original:undefined):null,[result,levels,mode])
 const start=result?.offset||0,end=audio?Math.min(duration,start+audio.duration):duration
 function stop(){source.current?.stop();source.current?.disconnect();source.current=null}
 function sync(){
 stop()
 const v=video.current!,context=ctx.current
 v.muted=!!audio&&mode!==0
 if(!audio||!context||!v.muted||v.paused||v.seeking||v.currentTime>=end)return
 const node=context.createBufferSource();source.current=node;node.buffer=audio;node.connect(context.destination);node.start(0,Math.max(0,v.currentTime-start))
 }

 useEffect(()=>()=>{stop();void ctx.current?.close()},[])
 useEffect(()=>{const v=video.current!
 if(!result){if(!processing)setChoice(undefined);return}
 if(v.currentTime<start||v.currentTime>=end){v.currentTime=start;setTime(start)}
 },[result,start,end,processing])
 useEffect(()=>{sync();return stop},[audio,mode])
 function resume(){ctx.current??=new AudioContext();return ctx.current.resume()}
 function select(i:number){
 const v=video.current!
 if(i&&!result)v.pause()
 if(i!==mode){
 stop()
 if(i&&!v.paused){try{void resume().catch(()=>{v.pause();onError()})}catch{onError();return}}
 v.muted=!!result&&i!==0
 }
 setChoice(i)
 }
 async function toggle(){const v=video.current!;if(!v.paused){v.pause();return}
 try{if(v.currentTime>=end-.02||v.currentTime<start)v.currentTime=start
 // Unlock Web Audio on the play gesture, even if separation finishes mid-playback.
 await resume();if(!mode)select(0);await v.play()}catch{onError()}}
 return <div className="monitor"><video src={url} playsInline preload="auto" ref={video} onPlaying={()=>{setPlaying(true);sync()}} onPause={()=>{setPlaying(false);stop()}} onSeeking={stop} onSeeked={sync} onWaiting={stop} onTimeUpdate={e=>{const v=e.currentTarget;setTime(v.currentTime);if(v.currentTime>=end)v.pause()}}/>
 <div className="transport"><button disabled={pending} onClick={toggle}>{playing?t.pause:t.play}</button><input type="range" aria-label={t.position} min={start} max={end} step="0.01" value={time} onChange={e=>{setTime(+e.target.value);video.current!.currentTime=+e.target.value}}/><output>{stamp(time)} / {stamp(end)}</output></div>
 <div className="listen" data-state={audio?'result':undefined}>{audio&&<Wave audio={audio}/>}<div className="ss-cluster">{(audio?[t.original,t.adjusted,t.removed]:[t.original,t.adjusted]).map((title,i)=><button key={title} data-mix={["original","adjusted","removed"][i]} aria-pressed={mode===i} onClick={()=>{if(i===1&&!result&&!processing){video.current?.pause();setChoice(1);onAdjust()}else select(i)}}>{title}</button>)}</div>{pending&&<p role="status">{t.adjustedPending}</p>}</div>
 </div>
}
