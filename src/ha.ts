import {createConnection,getAuth,subscribeEntities,callService} from "home-assistant-js-websocket"
import {adapt, command} from "./adapter.js"
type State = ReturnType<typeof adapt> & {readOnly?:boolean}
const env=import.meta.env
const configured:string=(env.VITE_HA_URL||'').trim()
export const available=!!configured
export const callback=new URLSearchParams(location.search).has('code')
export async function connect(update:(model:State)=>void){
 const url=new URL(configured)
 if(url.origin!==configured.replace(/\/$/,'')||url.username||url.password||
    (url.protocol!=="https:"&&!(['127.0.0.1','localhost'].includes(url.hostname)&&url.protocol==="http:")))throw Error('Invalid HA origin')
 const hassUrl=url.origin,clientId=location.origin+'/'
 if(callback&&sessionStorage.getItem('taco.origin')!==hassUrl)throw Error('Login not started')
 if(!callback)sessionStorage.setItem('taco.origin',hassUrl)
 const timers:Record<string,string>=JSON.parse(env.VITE_OFF_TIMERS||'{}')
 if(!timers||typeof timers!=='object'||Array.isArray(timers))throw Error('Invalid timer mapping')
 const auth=await getAuth({hassUrl,clientId,redirectUrl:clientId,limitHassInstance:true})
 sessionStorage.removeItem('taco.origin')
 history.replaceState(null,'','/')
 const conn=await createConnection({auth})
 let up=conn.connected

 const rooms:Record<string,string>={}
 const hardware:Record<string,{id:string;name:string;original?:string}>={}
 const readOnly=env.VITE_HA_CONTROL!=='enabled'
 const state=()=>({...adapt({},rooms),online:false,readOnly})
 let current:State=state()
 let states:Record<string,unknown>={}
 const refresh=()=>{
  current={...adapt(states,rooms,timers,hardware),online:up&&conn.connected,readOnly}
  update(current)
 }
 const disconnect=()=>{up=false;current={...current,online:false};update(current)}
 conn.addEventListener('disconnected',disconnect)
 conn.addEventListener('reconnect-error',disconnect)
 conn.addEventListener('ready',()=>{up=true})
 const stop=subscribeEntities(conn,entities=>{states=entities;up=conn.connected;refresh()})
 type Registry={entity_id?:string;device_id?:string;id?:string;area_id?:string;name?:string;name_by_user?:string}
 const list=(type:string)=>conn.sendMessagePromise<Registry[]>({type:'config/'+type+'/list'}).catch(()=>[])
 Promise.all(['area_registry','device_registry','entity_registry'].map(list)).then(([areas,devices,entities])=>{
  const names=new Map(areas.map(a=>[a.area_id,a.name] as const))
  const lookup=new Map(devices.map(d=>[d.id,d] as const))
  for(const e of entities){
   const device=e.device_id?lookup.get(e.device_id):undefined
   const name=names.get(e.area_id||device?.area_id)
   if(e.entity_id&&e.device_id)hardware[e.entity_id]={id:e.device_id,name:device?.name_by_user||device?.name||'',original:device?.name}
   if(e.entity_id&&name)rooms[e.entity_id]=name
  }
  refresh()
 })
 return {
  async camera(id:string,signal:AbortSignal){
   if(!up||!conn.connected||!/^camera\.[a-z0-9_]+$/.test(id)||!current.devices.some(d=>d.id===id&&!d.offline))throw Error('Unavailable')
   const response=await fetch(hassUrl+'/api/camera_proxy/'+encodeURIComponent(id),{
    signal,cache:'no-store',credentials:'omit',redirect:'error',
    headers:{Authorization:'Bearer '+auth.accessToken}
   })
   if(!response.ok)throw Error('Camera request failed')
   const blob=await response.blob()
   if(!['image/jpeg','image/png','image/webp'].includes(blob.type))throw Error('Unsupported image')
   return URL.createObjectURL(blob)
  },
  async send(op:string,item:{id:string},v?:number|string|boolean){
   if(readOnly||!up||!conn.connected||!current.online)throw Error('Read only')
   const fresh=[...current.devices,...current.rules,...current.scenes].find(x=>x.id===item.id)
   if(!fresh||fresh!==item)throw Error('Stale target')
   const [domain,service,data]=command(op,fresh,v) as unknown as [string,string,Record<string,unknown>]
   await callService(conn,domain,service,data)
  },
  async exit(){
   stop();conn.close()
   try{await auth.revoke()}finally{location.replace('/')}
  }
 }
}