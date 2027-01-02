// Local layout format: type + (x,y) pairs in a 50 × 45 grid. Only vertices,
// never HTML, external URLs, entity IDs or commands, can be imported.
const samplePlan='Mbfhfhdsdsyby-SbysysQbQ-LsdMdMbXbXCsC-DsCXCXQsQ'
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const planTypes={
 M:['主卧',['主卧','卧室'],38,49,['light',19,64],['climate',49,82]],
 A:['次卧一',['次卧一','次卧1'],55,68,['light',36,82]],
 B:['次卧二',['次卧二','次卧2'],47,61,['light',45,78]],
 W:['卫生间',['卫生间','公卫'],51,42,['fan',46,69]],
 E:['主卫',['主卫','主卧卫生间'],51,42,['light',46,68]],
 S:['书房',['书房'],74,61,['light',70,78]],
 K:['厨房',['厨房'],50,37,['light',56,69]],
 U:['生活阳台',['生活阳台','阳台'],51,26,['switch',49,68]],
 L:['客厅',['客厅'],47,68,['light',22,43],['climate',84,43],['cover',51,14],['media_player',76,75]],
 D:['餐厅',['餐厅'],34,29,['light',20,60],['switch',80,56]],
 C:['客餐厅',['客餐厅','客厅','餐厅'],50,50,['light',24,27],['climate',89,28],['cover',46,6],['vacuum',78,80]],
 H:['',[],0,0]
}
function decodePlan(code){
 if(typeof code!=='string'||code.length>650)return null
 const rooms=[]
 for(const part of code.split('-')){
  const id=part[0],spec=planTypes[id]
  if(!spec||rooms.some(r=>r.id===id)||part.length<7||part.length%2!==1)return null
  const pts=[]
  for(let i=1;i<part.length;i+=2){
   const x=letters.indexOf(part[i]),y=letters.indexOf(part[i+1])
   if(x<0||y<0||x>50||y>45)return null
   pts.push([x*20,y*20])
  }
  const [xs,ys]=[0,1].map(i=>pts.map(pt=>pt[i]))
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
  if(w<60||h<60)return null
  const [name,areas,tx,ty,...pins]=spec
  rooms.push({id,name,areas,tx,ty,pins,x,y,w,h,pts})
 }
 return rooms.some(r=>r.name)?rooms:null
}
function areaNames(r,u){
 const binding=u.bindings?.[r.id]
 return binding?[binding]:r.areas
}
function mapDevices(r,u,ds){
 const areas=areaNames(r,u)
 return ds.filter(d=>areas.includes(d.room))
}
function furnishings(id){
 const box=(x,y,w,h,rx=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'"/>'
 const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 const line=d=>'<path d="'+d+'" fill="none"/>'
 const table=(x,y,w,h)=>box(x+2,y-5,10,6)+box(x+w-12,y-5,10,6)+box(x+2,y+h-1,10,6)+box(x+w-12,y+h-1,10,6)+box(x,y,w,h)
 switch(id){
 case 'A':return box(27,20,39,39)+box(30,21,16,7)+box(47,21,16,7)+box(70,23,12,9)+line('M27 31h39M22 3h68')
 case 'B':return box(6,21,77,29)+box(7,22,12,12)+box(7,36,12,12)+box(6,52,14,9)+line('M24 21v29M6 2h64')
 case 'M':return box(5,58,51,29)+box(6,59,9,12)+box(6,73,9,12)+box(5,47,12,9)+box(5,89,12,8)+line('M19 58v29M5 98h57')
 case 'S':return box(50,28,44,14)+box(59,29,25,5)+box(64,36,16,3)+box(65,43,13,9,4)+box(91,48,6,44)+line('M91 56h6M91 64h6M91 72h6M91 80h6')
 case 'K':return box(3,4,22,91)+box(5,6,18,15)+box(70,4,25,19)+circle(14,60,7)+circle(14,74,7)+line('M27 97h52')
 case 'E':case 'W':return box(6,4,88,21)+box(10,7,36,14)+circle(72,15,7)+box(9,74,24,15,6)+line('M50 5v18')
 case 'U':return box(7,45,31,30)+circle(22,60,10)+box(60,43,31,36)+line('M66 43v36M72 43v36M78 43v36M84 43v36')
 case 'D':return table(32,42,36,30)+box(89,12,8,75)
 case 'L':case 'C':return '<g transform="scale(1 '+(id==='L'?1.43:1)+')">'+
  box(14,11,15,29)+box(28,11,33,10)+line('M19 11v26h10M29 21V11M44 21V11M19 29h10M10 2H78')+
  box(90,15,4,22)+box(87,19,3,14)+box(41,26,16,8,4)+box(59,35,12,6)+'</g>'+
  (id==='C'?table(21,66,37,11):'')
 default:return ''
 }
}
function planArt(rooms,chosen){
 const point=([x,y])=>x+','+y
 const content=rooms.map(r=>{
  const active=r.id===chosen
  const poly=r.pts.map(point).join(' ')
  return '<g><polygon points="'+poly+'" fill="'+(active?'#51677b':r.id==='H'?'#374250':'#303d4d')+'"/>'+
   '<g transform="translate('+r.x+' '+r.y+') scale('+r.w/100+' '+r.h/100+')" fill="#d6d8df" fill-opacity=".18" stroke="#d6d8df" stroke-opacity=".55" stroke-width=".52">'+furnishings(r.id)+'</g></g>'
 }).join('')
 const walls=rooms.map(r=>'<polygon points="'+r.pts.map(point).join(' ')+'"/>').join('')
 // Indicate the entrance along the nearest long edge, keeping each geometry independent.
 const doors=rooms.some(r=>r.id==='H')?rooms.map(({id,x,y,w,h})=>{
  const size=Math.min(47,w*.28,h*.26)
  const bottom='translate('+(x+w*.91)+' '+(y+h)+') scale(-1 -1)'
  const top='translate('+(x+w*.31)+' '+y+')'
  const side='translate('+x+' '+(y+h*.92)+') rotate(-90)'
  const to={A:bottom,B:bottom,W:bottom,M:top,E:top,K:top,U:top,S:side}[id]
  if(!to)return ''
  return '<g transform="'+to+' scale('+size/40+')" fill="none"><path stroke="#364252" stroke-width="12" d="M0 0H40"/><path d="M0 0V40 A40 40 0 0 0 40 0" stroke="#acb5c1" stroke-width="1.6"/></g>'
 }).join(''):''
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 1012 912">'+content+
  '<g fill="none" stroke="#bec5cc" stroke-linejoin="round" stroke-width="6">'+walls+'</g>'+doors+'</svg>'
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}
function roomPosition(r,x,y){
 return {left:(r.x+r.w*x/100+6)/10.12+'%',top:(r.y+r.h*y/100+6)/9.12+'%'}
}
function boardView(h,u,m,a,tools){
 const {E,i,btn,text,status,deck,alerts,clock,allRooms,targets}=tools
 const rooms=u.plan,selected=rooms.find(r=>r.id===u.zone)
 const shapes=[],names=[],markers=[]
 for(const r of rooms){
  if(!r.name)continue
  const devices=mapDevices(r,u,m.devices)
  const clip='polygon('+r.pts.map(([x,y])=>((x-r.x)*100/r.w)+'% '+((y-r.y)*100/r.h)+'%').join(',')+')'
  shapes.push(h('button',{key:r.id,type:'button',className:'fp-hit','data-zone':r.id,
   'aria-label':'查看'+r.name+'设备','aria-expanded':String(r===selected),
   style:{...roomPosition(r,0,0),width:r.w/10.12+'%',height:r.h/9.12+'%',clipPath:clip},
   onClick:ev=>a.selectRoom(r.id,ev.currentTarget)}))
  names.push(h('span',{key:r.id,className:'fp-label','aria-hidden':'true',style:roomPosition(r,r.tx,r.ty)},r.name))
  for(const [kind,x,y] of r.pins){
   const d=devices.find(v=>v.kind===kind&&!v.offline)||devices.find(v=>v.kind===kind)
   if(!d)continue
   const open=d.toggle===false
   const label=d.room+d.name
   markers.push(h('button',{type:'button',key:r.id+d.id,'data-pin':d.id,
    className:'fp-pin '+(d.offline?'fp-dead':d.on?'fp-on fp-'+kind:''),
    style:roomPosition(r,x,y),title:label+' · '+status(d),
    'aria-label':label+(open?'查看控制':d.on?'快速关闭':'快速开启'),
    onClick:e=>open?a.detail(d.id,e.currentTarget):a.act('toggle',d.id)},E('span','',i(d.icon,19))))
  }
 }
 const zoom=u.zoom||1
 const map=E('div','fp-stage',
  h('div',{className:'fp-viewport','aria-label':'全屋户型图'},
   h('div',{className:'fp-map',style:{transform:'translate('+(u.panX||0)+'px,'+(u.panY||0)+'px) scale('+zoom+')'}},
    h('img',{src:u.art,alt:'',draggable:false}),...shapes,...names,...markers)),
  E('div','fp-zoom',btn('',()=>a.zoom(-.5),'缩小户型','−'),btn('',()=>a.zoom(0),'还原户型',Math.round(zoom*100)+'%'),btn('',()=>a.zoom(.5),'放大户型','＋')))
 let panel
 if(selected){
  const r=selected,areas=areaNames(r,u),devices=mapDevices(r,u,m.devices)
  const info=areas.map(n=>m.climate?.[n]).find(Boolean)||[]
  const group=(op,label)=>h('button',{type:'button',className:'t-group','aria-label':r.name+label,
   disabled:!m.online||!!m.readOnly||!targets(m.devices,areas,op).length,onClick:()=>a.group(areas,op,r.name)},label)
  const binding=u.bindings[r.id]
  panel=h('section',{className:'fp-pop',key:r.id,'aria-label':r.name+'设备面板',role:'region'},
   E('div','fp-head',E('h2','',r.name),E('small','',...info.filter(Boolean).map(t=>t+' ')),
    btn('fp-close',a.dismissRoom,'关闭房间',i('x',19))),
   E('div','fp-list',...devices.map(d=>h('div',{className:'fp-line',key:d.id,'data-device':d.id},
    h('button',{type:'button',disabled:d.offline||!m.online||!!m.readOnly||u.pending.has(d.id),
     'aria-label':(d.toggle===false?'查看':d.on?'关闭':'开启')+d.room+d.name,
     className:'fp-switch '+(d.on&&!d.offline?'fp-on fp-'+d.kind:''),
     onClick:e=>d.toggle===false?a.detail(d.id,e.currentTarget):a.act('toggle',d.id)},E('span','',i(d.icon,19))),
    btn('fp-row',e=>a.detail(d.id,e.currentTarget),d.room+d.name+'详情',
     text(devices.some(x=>x.id!==d.id&&x.name===d.name)?d.room+' · '+d.name:d.name,u.pending.has(d.id)?'等待响应':status(d)),i('chevron-right',15)))),
    !devices.length&&E('p','fp-empty',m.demo?'这里还没有模拟设备':'暂无设备，请核对下方的 HA 区域')),
   devices.length>0&&E('div','fp-batch',group('lights','开灯'),group('dark','关灯'),group('off','一键关闭')),
   !m.demo&&E('label','fp-link','HA 区域',h('select',{'aria-label':'关联区域',defaultValue:binding||'',onChange:e=>a.bind(r.id,e.target.value)},
    h('option',{value:''},'自动 · '+r.areas.join(' / ')),...allRooms.filter(n=>n&&n!=='未分配').map(n=>h('option',{key:n,value:n},n)))),
   E('small','fp-help','点图标控制 · 点名称调节'))
 }
 return E('div','fp-board',map,E('div','fp-aside',deck,panel||E('div','fp-idle',
  E('div','t-title',E('h2','','全屋概览'),clock),alerts,
  E('p','','点房间查看设备，长按图标调节'),
  E('small','',u.custom?'本机户型 · 设备位置为示意':'示例户型 · 设备位置为示意'))))
}
function planDemo(m,rooms){
 const extras={A:['light','床头灯','lamp'],B:['light','台灯','lamp-desk'],K:['light','操作台灯','lightbulb'],
  W:['fan','排风扇','fan'],E:['light','镜前灯','lightbulb'],U:['switch','晾衣架照明','plug']}
 for(const r of rooms){
  if(!extras[r.id])continue
  const [kind,name,icon]=extras[r.id]
  m.devices.push({kind,id:kind+'.sample_'+r.id,name,room:r.name,icon,on:false,min:0,max:100,step:1,v:60,
   range:kind==='light',unit:'%',w:10})
 }
 return m
}
export {samplePlan,decodePlan,planArt,boardView,planDemo}
