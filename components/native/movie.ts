import {Input, BlobSource, MP4, Output, BufferTarget, Mp4OutputFormat, EncodedVideoPacketSource, EncodedPacketSink, AudioBufferSource, canEncodeAudio} from 'mediabunny'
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
export async function encode(file:File,mixed:AudioBuffer,progress:(fraction:number)=>void){
 if(!await canEncodeAudio('aac',{sampleRate:rate,numberOfChannels:1,bitrate:128000})){
 try{(await import('@mediabunny/aac-encoder')).registerAacEncoder()}catch{throw Error('encoderLoad')}
 }
 const input=open(file)
 try{
 const track=(await input.getPrimaryVideoTrack())!
 const config=await track.getDecoderConfig()
 if(!config)throw Error('video')
 const video=new EncodedVideoPacketSource('avc'), audio=new AudioBufferSource({codec:'aac',bitrate:128000})
 const target=new BufferTarget(), output=new Output({format:new Mp4OutputFormat(),target})
 output.addVideoTrack(video,{rotation:await track.getRotation()})
 output.addAudioTrack(audio)
 await output.start()
 const sink=new EncodedPacketSink(track)
 await Promise.all([audio.add(mixed).then(()=>audio.close()),(async()=>{
 let count=0
 for await(const packet of sink.packets()){
 await video.add(packet,count===0?{decoderConfig:config}:undefined)
 if(++count%15===0)progress(Math.min(.98,packet.timestamp/mixed.duration))
 }
 if(!count)throw Error('video')
 video.close()
 })()])
 await output.finalize()
 if(!target.buffer?.byteLength)throw Error('encode')
 return new Blob([target.buffer],{type:'video/mp4'})
 }finally{input.dispose()}
}
