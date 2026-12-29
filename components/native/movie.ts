import {Input, BlobSource, MP4, Output, BufferTarget, Mp4OutputFormat, EncodedVideoPacketSource, EncodedPacketSink, AudioBufferSource} from 'mediabunny'
export const rate = 44100
function open(file:File){return new Input({source:new BlobSource(file),formats:[MP4]})}
export async function inspect(file:File){
 const input=open(file)
 try{
 const video=await input.getPrimaryVideoTrack(), audio=await input.getPrimaryAudioTrack()
 if(!video || await video.getCodec()!=='avc') throw Error('video')
 if(!audio || await audio.getCodec()!=='aac') throw Error('audio')
 const duration=await input.computeDuration()
 if(!(duration>0 && isFinite(duration)))throw Error('video')
 return duration
 }finally{input.dispose()}
}
export async function decode(file:File){
 const context=new OfflineAudioContext(1,1,rate)
 const buffer=await context.decodeAudioData(await file.arrayBuffer())
 const data=new Float32Array(buffer.length)
 for(let c=0;c<buffer.numberOfChannels;c++){
 const channel=buffer.getChannelData(c)
 for(let i=0;i<data.length;i++) data[i]+=channel[i]/buffer.numberOfChannels
 }
 return data
}
export function mix(parts:Float32Array[],levels:number[],original?:Float32Array){
 const audio=new AudioBuffer({length:parts[0].length,numberOfChannels:1,sampleRate:rate})
 const channel=audio.getChannelData(0)
 for(let i=0;i<channel.length;i++){
 const value=(levels[0]*parts[0][i]+levels[1]*parts[1][i]+levels[2]*parts[2][i])/100
 channel[i]=Math.max(-.998,Math.min(.998,original?original[i]-value:value))
 }
 return audio
}
// Registration is global: Mediabunny prefers the custom AAC encoder once installed.
let local=false
async function bounded<T>(work:Promise<T>,ms:number,reason:string){
 let timer:ReturnType<typeof setTimeout>|undefined
 try{
  return await Promise.race([work,new Promise<never>((_,reject)=>{
   timer=setTimeout(()=>reject(Error(reason)),ms)
  })])
 }finally{clearTimeout(timer)}
}
export async function encode(file:File,mixed:AudioBuffer,progress:(fraction:number)=>void){
 if(!local){
  try{
   const config={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:1,bitrate:128000}
   if(typeof AudioEncoder!=='undefined'&&(await bounded(AudioEncoder.isConfigSupported(config),2000,'probe')).supported){
    return await mux(file,mixed,progress,12000)
   }
  }catch(e){
   if(e instanceof Error&&e.message==='video')throw e
   // Native AAC can reject or stop producing packets despite a positive probe.
   // Start over with fresh sources, never append to the partial MP4.
  }
  try{
   const encoder=await bounded(import('@mediabunny/aac-encoder'),15000,'encoderLoad')
   encoder.registerAacEncoder()
   local=true
  }catch{throw Error('encoderLoad')}
 }
 try{return await mux(file,mixed,progress,30000)}catch(e){
  if(e instanceof Error&&/AAC encoder worker failed to load|WebAssembly\.(instantiate|compile)|Failed to construct 'Worker'|wasm streaming compile/i.test(e.message))throw Error('encoderLoad')
  throw e
 }
}
async function mux(file:File,mixed:AudioBuffer,progress:(fraction:number)=>void,idleMs:number){
 const input=open(file)
 const target=new BufferTarget(), output=new Output({format:new Mp4OutputFormat(),target})
 let active=true, audioPackets=0, lastActivity=Date.now()
 let timer:ReturnType<typeof setInterval>|undefined
 const stalled=new Promise<never>((_,reject)=>{
  timer=setInterval(()=>{if(Date.now()-lastActivity>=idleMs)reject(Error('encode'))},1000)
 })
 async function write(){
 const track=(await input.getPrimaryVideoTrack())!
 const config=await track.getDecoderConfig()
 if(!config)throw Error('video')
 const video=new EncodedVideoPacketSource('avc'), audio=new AudioBufferSource({codec:'aac',bitrate:128000,onEncodedPacket(packet){
  if(packet.byteLength)audioPackets++
  lastActivity=Date.now()
 }})
 output.addVideoTrack(video,{rotation:await track.getRotation()})
 output.addAudioTrack(audio)
 await output.start()
 const sink=new EncodedPacketSink(track)
 await Promise.all([audio.add(mixed).then(()=>audio.close()),(async()=>{
 let count=0
 for await(const packet of sink.packets()){
 await video.add(packet,count===0?{decoderConfig:config}:undefined)
 if(!active)throw Error('encode')
 lastActivity=Date.now()
 if(++count%15===0)progress(Math.min(.98,packet.timestamp/mixed.duration))
 }
 if(!count)throw Error('video')
 video.close()
 })()])
 await output.finalize()
 if(!audioPackets||!target.buffer?.byteLength)throw Error('encode')
 return new Blob([target.buffer],{type:'video/mp4'})
 }
 try{return await Promise.race([write(),stalled])}
 catch(e){
  // Cancellation itself may wait on the unresponsive codec.
  void output.cancel().catch(()=>{})
  throw e
 }finally{
  active=false
  clearInterval(timer)
  input.dispose()
 }
}
