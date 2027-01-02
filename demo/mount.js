function mount(){
 const paths={
 circle:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12 M8 7H16 M10 16H14',
 house:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 'panels-top-left':'M3 4H21V20H3Z M3 10H21M10 10V20',
 sparkles:'M10 4Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 4Z M18 2V8 M15 5H21 M19 16V22 M16 19H22',
 'layout-dashboard':'M3 3H10V13H3Z M14 3H21V8H14Z M14 12H21V21H14Z M3 17H10V21H3Z',
 workflow:'M3 3H10V10H3Z M14 14H21V21H14Z M6 10V17H14',
 server:'M3 4H21V10H3Z M3 14H21V20H3Z M6 7H7 M6 17H7',
 'door-open':'M2 21H22 M6 21V4H18V21 M6 4 14 2V22L6 21 M11 12H11.2',
 clapperboard:'M3 10H21V21H3Z M3 10 2 6 20 2 21 6 3 10 M7 5 10 8 M14 3.5 17 6.5',
 moon:'M20 15A9 9 0 0 1 9 3 9.4 9.4 0 1 0 20 15Z',
 'cloud-sun':'M6 20A4 4 0 1 1 7 12 6 6 0 0 1 18 13A3.5 3.5 0 0 1 18 20Z M12 8A4 4 0 0 1 20 9 M16 2V3 M21 4 20 5 M10 4 11 5',
 thermometer:'M9 13V5A3 3 0 0 1 15 5V13A5 5 0 1 1 9 13Z M12 9V17 M11 17H13',
 droplets:'M9 4C6 10 3 11 3 15A6 6 0 0 0 15 15C15 11 11 9 9 4Z M14 6 17 2Q25 12 18 13',
 lightbulb:'M9 17C9 13 5 13 5 9A7 7 0 0 1 19 9C19 13 15 13 15 17Z M10 21H14',
 'lamp-floor':'M7 3H17L20 11H4Z M12 11V21 M8 21H16 M17 11V15',
 lamp:'M8 4H16L21 14H3Z M12 14V20 M8 20H16',
 'lamp-desk':'M3 21H15 M9 21 4 10 13 5 M11 9 16 3 21 9 16 15Z',
 snowflake:'M12 2V22 M3 7 21 17 M3 17 21 7 M9 4 12 7 15 4 M9 20 12 17 15 20 M4 10 7 9 6 5 M18 19 17 15 21 14 M3 14 7 15 6 19 M18 5 17 9 21 10',
 blinds:'M3 4H21V7H3Z M5 7V20 M19 7V20 M4 11H20 M4 15H20 M4 19H20 M12 7V13',
 speaker:'M5 2H19V22H5Z M12 6H12.1 M8 14A4 4 0 1 1 16 14A4 4 0 1 1 8 14',
 fan:'M12 12C11 8 5 3 11 2C17 1 18 6 12 12C16 11 21 5 22 11C23 17 17 18 12 12C13 16 19 21 13 22C7 23 6 18 12 12C8 13 3 19 2 13C1 7 6 6 12 12Z',
 plug:'M8 3V8 M16 3V8 M5 8H19V10Q19 17 12 17Q5 17 5 10Z M12 17V22',
 'chevron-right':'M9 5 16 12 9 19',star:'M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',x:'M5 5 19 19 M5 19 19 5',play:'M6 3 20 12 6 21Z',
 history:'M3 11A9 9 0 1 1 5 18 M3 5V11H9 M12 7V12L16 15',
 radio:'M11 12H13 M8 7Q3 12 8 17 M16 7Q21 12 16 17 M5 4Q-2 12 5 20 M19 4Q26 12 19 20',
 blocks:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
 'circle-alert':'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12 M12 6V13 M12 17H12.1',
 'hard-drive':'M2 13H22V20H2Z M2 13 6 4H18L22 13 M6 16.5H7',
 globe:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12 M2 12H22 M12 2Q3 12 12 22Q21 12 12 2Z',
 image:'M3 4H21V20H3Z M3 17 9 12 12 15 17 9 21 13 M8 8H8.2',
 dot:'M11 12H13'}
 const host=document.getElementById('taco-home')
 const canvas=document.createElement('canvas')
 function h(tag,props,...kids){
  let node=tag==='canvas'?canvas:document.createElement(tag)
  if(tag==='i'){
   const svg=t=>document.createElementNS('http://www.w3.org/2000/svg',t)
   node=svg('svg');const p=svg('path')
   for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linejoin':'round','stroke-linecap':'round'}))node.setAttribute(k,v)
   p.setAttribute('d',paths[props['data-lucide']]||paths.dot);node.append(p)
  }
  for(const [k,v] of Object.entries(props||{})){
   if(v==null||k==='key')continue
   if(k==='disabled'||k==='inert'){if(v)node.setAttribute(k,'');continue}
   if(k==='style')for(const [name,value] of Object.entries(v))node.style.setProperty(name==='clipPath'?'clip-path':name,value)
   else if(k==='defaultValue'){if(tag!=='select')node.value=v}
   else if(k.startsWith('on'))node.addEventListener(k.slice(2).toLowerCase(),v)
   else node.setAttribute(k==='className'?'class':k,v)
  }
  for(const child of kids)if(child!=null&&child!==false)node.append(child)
  if(tag==='select')node.value=props.defaultValue
  return node
 }
 // Replacing the demo tree can discard the scroll anchor and focused scene.
 // Only navigation should reset the window. Preserve horizontal readings too.
 function render(tree){
  const x=window.scrollX,y=window.scrollY
  const oldTrack=host.querySelector('.hub-track')
  const left=oldTrack?.scrollLeft||0
  const scene=document.activeElement?.dataset?.scene
  host.replaceChildren(tree)
  const track=host.querySelector('.hub-track')
  if(track&&left)track.scrollLeft=left
  if(scene)Array.from(host.querySelectorAll('[data-scene]')).find(b=>b.dataset.scene===scene)?.focus({preventScroll:true})
  if(window.scrollY!==y||window.scrollX!==x)window.scrollTo(x,y)
 }
 controller(host,h,render,{icons:()=>{},scroll:()=>window.scrollTo(0,0)})
}