import React,{createElement as make,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {LampFloor,Snowflake,Blinds,Speaker,Lamp,Fan,Lightbulb,LampDesk,Plug,House,DoorOpen,Clapperboard,Moon,Dot,PanelsTopLeft,Sparkles,LayoutDashboard,Workflow,Server,ChevronRight,CloudSun,Thermometer,Droplets,History,Play,Radio,Blocks,CircleAlert,HardDrive,Globe,Image,Star,X,Circle} from 'lucide-react'
import {controller} from './ui.js'
import {adapt} from './adapter.js'
import {available,callback,connect} from './ha'
import './style.css'

const icons={LampFloor,Snowflake,Blinds,Speaker,Lamp,Fan,Lightbulb,LampDesk,Plug,House,DoorOpen,Clapperboard,Moon,Dot,PanelsTopLeft,Sparkles,LayoutDashboard,Workflow,Server,ChevronRight,CloudSun,Thermometer,Droplets,History,Play,Radio,Blocks,CircleAlert,HardDrive,Globe,Image,Star,X,Circle}
function h(tag:string,props:any,...children:React.ReactNode[]):React.ReactNode{
 if(tag==='i'){
  const key=props['data-lucide'].split('-').map((part:string)=>part[0].toUpperCase()+part.slice(1)).join('')
  const Icon=icons[key as keyof typeof icons]||icons.Circle
  return make(Icon,{style:props.style,'aria-hidden':true})
 }
 return make(tag,props,...children)
}
const host=document.getElementById('taco-home')!
let api:ReturnType<typeof controller>|undefined
let session:Awaited<ReturnType<typeof connect>>|undefined
let model:any={...adapt({}),online:false,readOnly:true}
async function login(){
 const btn=document.getElementById('login') as HTMLButtonElement
 btn.disabled=true;btn.textContent='正在连接…'
 try{
  session=await connect(next=>{model=next;if(session)api?.update(next)})
  api?.destroy();api=undefined
  btn.hidden=true
  start()
 }catch{
  history.replaceState(null,'','/')
  btn.disabled=false;btn.textContent='连接失败，重新登录 HA'
 }
}
function Home(){
 const [tree,setTree]=useState<React.ReactNode>(null)
 useEffect(()=>{
  const settings={scroll:()=>window.scrollTo(0,0),...(session?{model,send:session.send,camera:session.camera,exit:session.exit}:{})}
  api=controller(host,h,setTree,settings)
  return ()=>{api?.destroy();api=undefined}
 },[])
 return <>{tree}</>
}
const root=createRoot(host)
function start(){root.render(<Home key={session?'authenticated':'demo'}/>)}
const btn=document.getElementById('login') as HTMLButtonElement
btn.hidden=!available
btn.onclick=login
if(available&&callback)void login()
else start()
if('serviceWorker' in navigator&&import.meta.env.PROD)void navigator.serviceWorker.register('/sw.js')
