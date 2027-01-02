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
 const {E,i,btn,text,status,deck,alertsStrip,allRooms,targets}=tools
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
    h('img',{src:u.art,alt:'',draggable:false}),...shapes,...names,...markers)))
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
 return E('div','fp-board',map,E('div','fp-aside',deck,panel||alertsStrip))
}
function planDemo(m,rooms){
 const extras={A:['light','床头灯','lamp'],B:['light','台灯','lamp-desk'],K:['light','操作台灯','lightbulb'],
  W:['fan','排风扇','fan'],E:['light','镜前灯','lightbulb'],U:['switch','晾衣架照明','plug']}
 for(const r of rooms){
  if(!extras[r.id])continue
  const [kind,name,icon]=extras[r.id]
  m.devices.push({kind,id:kind+'.sample_'+r.id,name,room:r.name,icon,on:false,min:0,max:100,step:1,v:60,
   range:kind==='light',unit:'%'})
 }
 return m
}
function landscape(el){
 const g=el.getContext('2d'),W=el.width=1600,H=el.height=1200
 let seed=3487;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=g.createLinearGradient(0,0,0,H)
 ;['#273e67','#57698b','#bb8d9c','#efa796','#eca484','#916f87','#354566','#132741','#101f38'].forEach((c,i)=>sky.addColorStop(i/8,c))
 g.fillStyle=sky;g.fillRect(0,0,W,H)
 const sun=g.createRadialGradient(1150,420,15,1150,420,460)
 sun.addColorStop(0,'#ffe1a5');sun.addColorStop(.32,'#ffc6829e');sun.addColorStop(1,'#faa17b00')
 g.fillStyle=sun;g.fillRect(0,0,W,H)
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
 for(let i=0;i<260;i++)dot(rand()*W,rand()*320,rand()*1.5,'#fffc')
 dot(1150,400,40,'#fff3cd')
 for(let i=0;i<55;i++){
  g.fillStyle='rgba(255,222,210,.048)';let x=rand()*W,y=120+rand()*280
  g.beginPath();g.ellipse(x,y,rand()*240,rand()*5,-.04,0,7);g.fill()
 }
 const ranges=[[410,372,410,500,431,392,485,511,460,385,361],[359,423,470,472,510,540,480,532,515,451,396],[416,465,460,534,551,579,572,544,516,480,424],[474,483,571,581,603,613,590,565,548,510,485],[529,574,598,617,626,626,622,610,583,541,493]]
 ranges.forEach((arr,n)=>{
  let line=[]
  function ridge(a,b,x,len,h){if(len<2){line[x]=a;return}const mid=(a+b)/2+(rand()-.5)*h;ridge(a,mid,x,len/2,h*.59);ridge(mid,b,x+len/2,len/2,h*.59)}
  for(let i=0;i<10;i++)ridge(arr[i],arr[i+1],i*256,256,65-n*7)
  g.fillStyle=['#a07489','#805f7b','#604f71','#424264','#243657'][n]
  for(let x=0;x<W;x++){let y=line[Math.floor(x*1.6)];g.fillRect(x,y,1,626-y);g.globalAlpha=.38;g.fillRect(x,626,1,(626-y)*.91);g.globalAlpha=1}
 })
 for(let i=0;i<6500;i++){
  const z=rand(),y=626+z*570,x=rand()*W
  g.fillStyle=Math.abs(x-1150)<(10+rand()*120)*(.8+z)?'rgba(255,205,153,'+(.55*(1-z))+')':rand()<.5?'#cadfff11':'#0f213518'
  g.fillRect(x,y,2+rand()*62,rand()*2+.4)
 }
 for(let i=0;i<230;i++)dot(rand()*570,615+rand()*11,rand()*1.6,'#ffd09c')
}
function recommend(m,hour){
 const people=m.members||[],away=people.length&&people.every(p=>p.state==='away')
 const tags=away?/回家|归家|到家/:hour<6||hour>=22?/睡|晚安/:hour<9?/早|起床|晨/:hour<17?/离家|出门|离开/:hour<19?/回家|归家|到家/:/观影|电影|影音/
 return m.scenes.find(s=>!s.offline&&tags.test(s.name))
}
function daylight(m,hour){
 if(m.condition==='rainy'||m.condition==='pouring'||m.condition==='lightning-rainy')return 'rain'
 if(m.sun==='below_horizon'||(!m.sun&&(hour<6||hour>=20)))return 'night'
 if(m.condition==='cloudy'||m.condition==='fog')return 'cloud'
 return hour<8||hour>=17?'dusk':'day'
}
function warnings(m){
 const all=[...(m.alerts||[])]
 if(!m.online)all.unshift({name:'连接中断',info:'状态可能已过期'})
 for(const x of [...m.devices,...m.rules])if(x.offline)all.push({name:[x.room,x.name].filter(Boolean).join(' · '),info:'设备不可用',item:x.id})
 return all
}
function quickValues(d){
 const v={light:[10,50,100],climate:[22,25,27],fan:[25,50,100],cover:[0,50,100],media_player:[10,30,60]}[d.kind]||[]
 const list=d.kind==='climate'&&d.min>45?[68,72,76]:v
 return [...new Set(list.map(x=>+Math.max(d.min,Math.min(d.max,d.min+Math.round((x-d.min)/d.step)*d.step)).toFixed(2)))]
}
function simulateDevice(d,op,value){
 if(op==='mode'){d.mode=value;d.on=value!=='off'}
 if(op==='speed')d.speed=value
 if(op==='swing')d.swing=value
 if(op==='kelvin'){d.kelvin=value;d.color=null;d.on=true}
 if(op==='color'){d.color=value;d.on=true}
 if(op==='transport'){
  d.on=true
  if(value==='play'||value==='pause')d.playing=value==='play'
  else {d.track=(d.track+(value==='next'?1:2))%3;d.playing=true}
  d.title=['海岸电台','雨落山间','夜色随行'][d.track]
 }
 if(op==='clean'){d.state=value==='start'?'cleaning':value==='pause'?'paused':'docked';d.on=d.state==='cleaning'}
 if(op==='timer')d.deadline=value?Date.now()+60000*value:0
}
function expire(m,now){
 if(!m.demo)return 0
 let count=0
 for(const d of m.devices)if(d.deadline&&d.deadline<=now){d.deadline=0;d.on=false;count++}
 return count
}
function demo(){
 const names=[
 ['light','落地灯','客厅',76,'lamp-floor'],['climate','空调','客厅',25,'snowflake'],['cover','纱帘','客厅',45,'blinds'],['media_player','音响','客厅',0,'speaker'],
 ['light','床头灯','卧室',32,'lamp'],['fan','循环扇','书房',0,'fan'],['light','主灯','餐厅',0,'lightbulb'],['light','阅读灯','书房',0,'lamp-desk'],['switch','咖啡机','餐厅',0,'plug'],['climate','空调','卧室',0,'snowflake']]
 const devices=names.map(([kind,name,room,v,icon],i)=>({id:kind+'.demo_'+i,kind,name,room,on:v>0,v:v||(kind==='climate'?26:60),icon,range:!['switch'].includes(kind),min:kind==='climate'?16:0,max:kind==='climate'?30:100,unit:kind==='climate'?'°C':'%',step:1}))
 for(const d of devices){
  if(d.kind==='light')Object.assign(d,{kelvin:3200,rangeK:[2200,6500],rgb:true})
  if(d.kind==='climate')Object.assign(d,{modes:['cool','heat','dry','fan_only','auto'],mode:'cool',speeds:['auto','low','medium','high'],speed:'auto'})
  if(d.kind==='fan')d.swing=false
  if(d.kind==='media_player')Object.assign(d,{playing:false,title:'海岸电台',track:0,transport:['prev','play','pause','next']})
 }
 devices.push({kind:'vacuum',id:'vacuum.demo',room:'客厅',name:'扫地机器人',icon:'circle',toggle:false,on:false,state:'docked',battery:85,clean:['start','pause','return']})
 const ac={deviceId:'demo-ac',deviceName:'空调'}
 Object.assign(devices[1],ac,{functionName:'温控'})
 for(const [id,name] of [['ac_display','显示屏'],['ac_tone','提示音']]){
  devices.push({...ac,kind:'switch',id:'switch.'+id,room:'客厅',name,icon:'plug',on:false,toggle:true,range:false})
 }
 const scenes=['回家','离家','观影','睡眠','起床'].map((name,i)=>({id:'s'+i,name,icon:['house','door-open','clapperboard','moon','cloud-sun'][i],desc:['客厅亮灯，空调设为 25°C','关闭灯光、空调、音响和咖啡机，合上纱帘','调暗落地灯，合帘并开启音响','关闭客厅设备，床头灯调至 10%','打开纱帘和餐厅主灯'][i]}))
 const rules=['日落时打开落地灯','早晨 07:30 拉开纱帘','离家时关闭所有灯光'].map((name,i)=>({id:'r'+i,name,on:i!==1,last:['今天 17:48','昨天 07:30','昨天 08:26'][i]}))
 return {demo:true,online:true,members:[{name:'小林',state:'home'},{name:'小夏',state:'away'}],condition:'partlycloudy',alerts:[{name:'书房窗户',info:'未关闭',open:true},{name:'玄关感应器',info:'电量 15%'}],devices,scenes,rules,climate:{'客厅':['24.5°C','58%'],'卧室':['23.8°C','56%'],'书房':['24.1°C','60%'],'餐厅':['25.0°C','55%']},weather:'晴间多云  23°',indoor:'24.5°C',humidity:'58%',logs:[],version:'演示模式'}
}
function perform(m,op,id,value){
 const d=m.devices.find(x=>x.id===id)
 if(d)simulateDevice(d,op,value)
 if(op==='toggle'&&d){
  d.on=!d.on
  if(!d.on&&d.kind==='media_player')d.playing=false
  if(d.on&&d.range&&d.v===0)d.v=d.prev||60
 }
 if(op==='set'&&d){if(d.v>0)d.prev=d.v;d.v=Math.max(d.min,Math.min(d.max,value));d.on=d.kind==='media_player'||d.v>0}
 if(d&&!d.on)d.deadline=0
 if(op==='scene'){
  const index=m.scenes.findIndex(x=>x.id===id)
  const changes=[{0:80,1:25,2:85,4:0},{0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0},{0:15,2:0,3:35,6:0},{0:0,1:0,2:0,3:0,4:10,5:0,6:0,7:0,8:0},{2:100,4:0,6:80}][index]
  Object.entries(changes).forEach(([n,v])=>{if(v||m.devices[n].kind==='cover')perform(m,'set',m.devices[n].id,v);else m.devices[n].on=false})
  if(index===1||index===3)for(const d of m.devices)if(d.id.includes('.sample_'))d.on=false
  if(index===2)m.devices[3].playing=true
  if(!m.devices[3].on)m.devices[3].playing=false
  for(const x of m.devices)if(!x.on)x.deadline=0
  m.logs.unshift({name:m.scenes[index].name+' · 场景',last:new Date().toLocaleTimeString('zh-CN')})
 }
 if(op==='rule'||op==='run'){
  const r=m.rules.find(x=>x.id===id)
  if(op==='rule')r.on=!r.on
  else{
   const j=m.rules.indexOf(r)
   if(j===2)m.devices.filter(x=>x.kind==='light').forEach(x=>x.on=false)
   else perform(m,'set',m.devices[j===0?0:2].id,j===0?78:100)
   r.last=new Date().toLocaleTimeString('zh-CN'); m.logs.unshift({name:r.name,last:r.last})
  }
 }
}
function ordered(ids,id,target){
 const a=ids.indexOf(id),b=ids.indexOf(target)
 if(a<0||b<0||a===b)return ids
 const next=ids.slice()
 next.splice(a,1);next.splice(b,0,id)
 return next
}
// Keep friendly names intact for HA commands and logs. Only shorten the panel labels.
function featureLabels(card){
 const labels=new Map(),counts=new Map()
 const fallback={climate:'温控',fan:'风扇',switch:'开关',cover:'窗帘',light:'灯光',media_player:'影音',vacuum:'清扫',camera:'画面'}
 for(const d of card.features){
  let label=(d.functionName||d.name).trim()
  const prefixes=[card.name,d.originalDeviceName].filter(Boolean).sort((a,b)=>b.length-a.length)
  for(const prefix of prefixes){
   if(!label.toLowerCase().startsWith(prefix.toLowerCase()))continue
   const rest=label.slice(prefix.length)
   if(/[a-z0-9]$/i.test(prefix)&&/^[a-z0-9]/i.test(rest))continue
   label=rest.replace(/^[\s·:：_—–/-]+/,'')
   break
  }
  label=label.replace(/\s+/g,' ').replace(/^(.+?) \1$/,'$1')
   .replace(/^童锁 物理控制锁$/,'童锁').replace(/^(.+) 开关$/,'$1')
  if(!label||label===d.id)label=fallback[d.kind]||'控制'
  labels.set(d.id,label)
  counts.set(label,(counts.get(label)||0)+1)
 }
 const seen=new Map()
 for(const [id,label] of labels){
  if(counts.get(label)<2)continue
  const n=(seen.get(label)||0)+1
  seen.set(label,n)
  labels.set(id,label+' '+n)
 }
 return labels
}
// Cards are for display only. Keep raw entities for commands and area actions.
function deviceCards(devices){
 const groups=new Map(),byEntity=new Map()
 for(const d of devices){
  // Respect explicit room overrides on multi-channel controllers.
  const key=d.deviceId?JSON.stringify([d.room,d.deviceId]):d.id
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(d)
 }
 const priority=['climate','fan','vacuum','media_player','light','cover','camera','switch']
 const cards=Array.from(groups.values(),features=>{
  features.sort((a,b)=>priority.indexOf(a.kind)-priority.indexOf(b.kind)||a.id.localeCompare(b.id))
  const main=features[0],live=features.filter(x=>x.on&&!x.offline),lost=features.filter(x=>x.offline).length
  const card=features.length===1?main:{
   id:main.id,room:main.room,kind:main.kind,icon:main.icon,name:main.deviceName||main.name,
   on:!!live.length,offline:lost===features.length,toggle:false,features,live,lost
  }
  for(const x of features)byEntity.set(x.id,card)
  return card
 })
 const favorites=ids=>[...new Set(ids.map(id=>byEntity.get(id)?.id||id))]
 return {cards,byEntity,favorites}
}
function roomTargets(devices,room,op){
 if(!room||room==='未分配')return []
 const areas=Array.isArray(room)?room:[room]
 return devices.filter(d=>d.room&&d.room!=='未分配'&&areas.includes(d.room)&&!d.offline&&d.toggle!==false&&
  (op==='lights'?d.kind==='light'&&!d.on:op==='dark'?d.kind==='light'&&d.on:op==='climateOff'?d.kind==='climate'&&d.on:d.on&&['light','climate','fan','media_player'].includes(d.kind)))
}
function preferences(key){
 try{
  const p=JSON.parse(localStorage.getItem(key))||{}
  const favs=Array.isArray(p.favs)?[...new Set(p.favs.filter(x=>typeof x==='string'))]:null
  const pics=Object.fromEntries(Object.entries(p.pics||{}).filter(([key,v])=>typeof v==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v)))
  return {theme:[0,1,2,3].includes(p.theme)?p.theme:3,favs,pics,idle:[1,5,15].includes(p.idle)?p.idle:0,
  source:typeof p.source==='string'?p.source:'',start:p.start===2?2:0}
 }catch{return {theme:3,pics:{},favs:null,idle:0,source:'',start:0}}
}
function choosePhoto(room,apply,error){
 const input=document.createElement('input')
 input.type='file';input.accept='image/jpeg,image/png,image/webp'
 input.onchange=()=>{
  const file=input.files?.[0]
  if(!file)return
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25000000)return error('请选用 25 MB 以内的 JPG、PNG 或 WebP 图片')
  const reader=new FileReader()
  reader.onerror=()=>error('图片读取失败')
  reader.onload=()=>{
   const img=new Image()
   img.onerror=()=>error('无法读取这张图片')
   img.onload=()=>{
    try{
     const scale=Math.min(1,(room?1024:1800)/Math.max(img.width,img.height))
     const c=document.createElement('canvas')
     c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
     c.getContext('2d').drawImage(img,0,0,c.width,c.height)
     const src=c.toDataURL('image/jpeg',.79)
     if(!src.startsWith('data:image/jpeg;base64,'))throw Error()
     apply(src)
    }catch{error('图片处理失败，请换一张较小的图片')}
   }
   img.src=reader.result
  }
  reader.readAsDataURL(file)
 }
 input.click()
}
function roomArt(name){
 const key=/卧|睡/.test(name)?1:/书|办公/.test(name)?2:/餐|厨/.test(name)?3:0
 const [sky,light,wall,shade,wood]=[
  ['#798cb2','#ffc08c','#a36f60','#332a3c','#734442'],
  ['#536a9c','#ebafbf','#8b7b9c','#20293f','#534660'],
  ['#79a5b0','#f4daab','#648987','#112e39','#335152'],
  ['#c8856a','#ffda91','#b3794d','#412830','#784d35']][key]
 const furnishing=[
 `<rect x="354" y="104" width="211" height="45" rx="16" fill="${wood}"/><path d="M357 139h205v24H357Z"/><rect x="365" y="128" width="186" height="20" rx="10" fill="${wall}"/><rect x="351" y="122" width="22" height="37" rx="8"/><rect x="548" y="122" width="22" height="37" rx="8"/><path d="M382 126l10-27 32 8-5 20M515 128l-30-2-5-24 33-6" fill="${light}" opacity=".74"/><path d="M446 146h88v6h-88zM457 151h4v29h-4zM517 151h4v29h-4z"/>`,
 `<rect x="397" y="86" width="186" height="74" rx="9"/><path d="M399 111h184l-45 51H328z" fill="${light}"/><path d="M387 120l14-24 69 2-18 22M465 120l17-23 66 1-16 22" fill="#f8e1d8"/><path d="M320 150l58-30h201v47H320z" fill="${wall}"/><path d="M321 147l38-18h221v13H358l-36 16Z" fill="${wood}"/><path d="M320 167h260v9H320Z"/>`,
 `<path d="M370 121h205v9H370zM382 129h9v51h-9zM550 129h9v51h-9z"/><rect x="412" y="64" width="90" height="49" rx="4"/><path d="M454 110h6v14h-6z"/><rect x="416" y="68" width="82" height="40" rx="2" fill="${sky}"/><path d="M417 107l21-18 20 8 20-11 20 14v8Z" fill="${light}"/><rect x="458" y="101" width="72" height="53" rx="16" fill="${wood}"/><path d="M490 151h8v25h-8z"/>`,
 `<path d="M457 0h3v50h-3Z"/><path d="M422 64q35-60 74 0Z" fill="${light}"/><path d="M348 98h50v48h-50zM513 98h50v48h-50z" fill="${wood}"/><ellipse cx="454" cy="121" rx="114" ry="10"/><path d="M444 126h20l6 52h-32Z"/><path d="M424 120q-18-10-7-23l-1-7h22l-1 7q9 13-7 23" fill="${light}"/><path d="M426 93q-25-41-35-12q19 3 35 12m1 0q3-38 24-28q-3 14-24 28"/>`
 ][key]
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 180"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs><path fill="${wall}" d="M0 0h640v180H0Z"/><rect x="240" y="-12" width="299" height="146" fill="url(#a)"/><circle cx="362" cy="53" r="17" fill="#ffefc5"/><path d="M240 99l90-35 60 23 72-30 77 39v40H240Z" fill="${sky}" opacity=".6"/><path d="M240 111l76-23 76 16 76-19 70 25v27H240Z" fill="${wood}" opacity=".5"/><g fill="${shade}"><path d="M310 0h4v135h-4zM393 0h4v135h-4zM514 0h5v135h-5zM0 133H640V180H0Z" opacity=".57"/><path d="M540 0h45v133h-64z" fill="${light}" opacity=".4"/><path d="M595 100h4v52h-4Z"/><path d="M574 100l12-29h22l12 29Z" fill="${light}"/>${furnishing}</g></svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}
function renderHome(h,u,m,a){
 const E=(tag,cls,...rest)=>h(tag,{className:cls},...rest),i=(name,s=20)=>h('i',{'data-lucide':name,'aria-hidden':'true',style:{width:s+'px',height:s+'px'}})
 const btn=(cls,fn,label,...body)=>h('button',{type:'button',className:cls,onClick:fn,'aria-label':label},...(body.length?body:[label]))
 const title=(name,more)=>E('div','t-title',E('h2','',name),more)
 const text=(name,detail)=>E('div','t-name',E('strong','',name),E('small','',detail))
 const row=(name,info,icon='dot')=>E('div','t-row',i(icon),E('span','',name),E('b','',info))
 const blank=s=>E('div','t-pane t-none',s)
 const when=new Date(),hour=when.getHours(),greeting=hour<6?'夜深了':hour<11?'早上好':hour<14?'中午好':hour<18?'下午好':'晚上好'
 const tabs=['首页','房间','家庭中枢','智能','我的'],icons=['house','panels-top-left','layout-dashboard','sparkles','server']
 const {devices:raw,scenes:ss,rules:rs}=m
 const {cards:ds,byEntity}=deviceCards(raw)
 const matches=(d,k,only=false)=>(d.features||[d]).some(x=>x.kind===k&&(!only||x.on&&!x.offline))
 const active=m.online?ds.filter(d=>d.on&&!d.offline):[]
 const climate=m.climate||{},sources=Object.keys(climate)
 const ref=sources.includes(u.source)?u.source:sources.includes('客厅')?'客厅':sources[0]
 const [temp,humidity]=climate[ref]||[m.indoor,m.humidity]
 const members=m.members||[],atHome=members.filter(x=>x.state==='home').length
 const alerts=warnings(m),issues=alerts.filter(x=>!x.open)
 const doors=alerts.filter(x=>x.open)
 const suggested=recommend(m,hour)
 const kinds={light:'灯光',climate:'空调',cover:'窗帘',media_player:'影音',fan:'风扇',switch:'插座',vacuum:'清洁',camera:'摄像头'}
 const labels={cool:'制冷',heat:'制热',auto:'自动',fan_only:'送风',dry:'除湿',low:'低风',medium:'中风',high:'高风',heat_cool:'冷暖',sleep:'睡眠',quiet:'静音'}
 const timeStr=when.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
 const dateStr=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(when)
 const timeLeft=d=>d.deadline?' · '+Math.max(1,Math.ceil((d.deadline-Date.now())/60000))+' 分后关':''
 const lights=active.filter(d=>matches(d,'light',true)).length
 const toggle=(op,d,v)=>()=>a.act(op,d.id,v)
 const status=d=>d.offline?'不可用':d.features?d.live.length+' / '+d.features.length+' 项开启'+(d.lost?' · '+d.lost+' 项不可用':''):d.kind==='camera'?'查看画面':d.kind==='vacuum'?({cleaning:'清扫中',paused:'已暂停',docked:'已回充',returning:'回充中',idle:'待机',error:'异常'}[d.state]||d.state):!d.on?'已关闭':d.range&&d.v!=null?({climate:'设定 ',cover:'开启 ',media_player:'音量 ',light:'亮度 ',fan:'风速 '}[d.kind]||'')+d.v+d.unit:'已开启'
 const favs=[...new Set(u.favs.map(id=>byEntity.get(id)).filter(Boolean))]
 const editTile=(d,n)=>h('div',{className:'t-pane t-sort',key:d.id,'data-sort':d.id},
  E('div','t-sort-top',h('button',{type:'button','aria-label':'拖动排序 '+d.name,className:'t-grip'},'⠿'),btn('t-remove',()=>a.star(d.id),'移除 '+d.name,i('x',17))),
  text(d.name,d.room),E('div','t-sort-moves',n>0&&btn('',()=>a.move(d.id,favs[n-1].id),'前移 '+d.name,'前移'),n+1<favs.length&&btn('',()=>a.move(d.id,favs[n+1].id),'后移 '+d.name,'后移')))
 const tile=d=>h('div',{className:'t-device t-pane '+(d.on&&!d.offline?'t-on':'')+(d.offline?' t-dead':''),key:d.id,'data-device':d.id},
  btn('t-main',e=>a.detail(d.id,e.currentTarget.parentElement),d.room+d.name+'详情',E('span','t-kicker',u.p===1&&!u.mode?'':d.room),text(d.name,(u.pending?.has(d.id)?'等待响应':status(d))+timeLeft(d))),
  d.features?btn('t-circle t-power',e=>a.detail(d.id,e.currentTarget.parentElement),d.room+d.name+'全部功能',i(d.icon,23)):
  d.toggle===false?E('span','t-circle t-power',i(d.icon,23)):btn('t-circle t-power',toggle('toggle',d),(d.on?'关闭':'开启')+d.name,i(d.icon,23)))
 const tiles=arr=>arr.length?E('div','t-grid',...arr.map(tile)):blank('暂无设备，在房间中选择设备并收藏。')
 const selected=ss.find(s=>s.id===u.activeScene&&!s.offline)
 const quick=(suggested?[suggested,...ss.filter(s=>s!==suggested)]:ss).slice(0,4)
 // Keep the tapped tile in place. A scene picked from the full list can occupy slot four.
 if(selected&&!quick.includes(selected))quick[3]=selected
 const scenes=(all=false)=>ss.length?E('div',all?'t-grid t-fullsc':'t-scenes',
  ...(all?ss:quick).map(s=>h('button',{
   type:'button',key:s.id,className:'t-pane t-sc t-c'+(ss.indexOf(s)%4),
   'data-scene':s.id,'aria-label':s.name,'aria-pressed':String(s===selected),onClick:toggle('scene',s)
  },E('span','t-sico',i(s.icon,20)),all?text(s.name,s.desc||'点按执行'):s.name))
 ):blank('暂无可用场景')
 const jump=(page,label)=>btn('t-more',()=>a.go(page),label,label,i('chevron-right',15))
 const segments=(items,value,key)=>E('div','t-segs',...items.map((s,n)=>btn(value===n?'t-chosen':'',()=>a.ui({[key]:n}),s)))
 const gallery=(room='')=>{
  const pic=u.pics?.[room||'$home']
  return E('div','t-photo-menu',btn('t-circle',()=>a.photo(room),room?'更换'+room+'背景':'选择自定义壁纸',i('image',18)),pic&&btn('t-circle',()=>a.clearPic(room),room?'恢复'+room+'背景':'恢复默认壁纸',i('x',16)))
 }
 const roomBlock=r=>{
  const arr=ds.filter(d=>d.room===r),cl=m.climate?.[r]||[]
  const count=arr.filter(d=>d.on&&!d.offline).length
  const meta=[...cl.filter(Boolean),count+' / '+arr.length+' 开启'].join('  ·  ')
  const group=(op,label)=>{const count=roomTargets(raw,r,op).length
   return h('button',{type:'button',className:'t-group','aria-label':r+label,disabled:!count||!m.online||!!m.readOnly,onClick:()=>a.group(r,op)},label)}
  return E('div','t-room',E('div','t-banner',h('img',{className:'t-back',alt:'',src:u.pics?.[r]||roomArt(r)}),
   E('div','t-banner-head',E('h2','',r),u.roomEdit&&gallery(r)),E('div','t-meta',meta),
   r!=='未分配'&&arr.length>0&&E('div','t-actions',group('lights','开灯'),group('off','一键关闭'))),arr.length?tiles(arr):null)
 }
 const alertsView=items=>items.length?E('div','t-pane t-list',...items.map(x=>{
  const d=raw.find(d=>d.id===x.item)
  return d?btn('t-issue',ev=>a.detail(d.id,ev.currentTarget),x.name,text(x.name,x.info),i('chevron-right',16)):row(x.name,x.info,x.open?'door-open':'circle-alert')
 })):blank('当前没有提醒')
 const peopleView=()=>E('div','t-pane t-list',...members.map(x=>row(x.name,x.state==='home'?'在家':x.state==='away'?'离家':'状态未知','house')))
 const activity=()=>m.logs.length?E('div','t-pane t-list',...m.logs.slice(0,12).map(x=>row(x.name,x.last,'history'))):blank('本次会话暂无操作')
 const memberButton=members.length?btn('t-people',()=>a.go(4,{focus:'members'}),'家庭成员',E('span','t-faces',...members.slice(0,3).map(x=>E('b',x.state==='home'?'is-home':'',Array.from(x.name||'?')[0]))),atHome+' 人在家'):null
 const metric=(value,label,icon,fn)=>value!=null&&btn('',fn,label,i(icon,18),E('span','',value,E('small','',label)))
 const climateList=idx=>E('div','t-pane t-list',...sources.filter(r=>climate[r][idx]).map(r=>btn('t-issue',()=>a.go(1,{room:r,mode:0}),r+'环境',r,climate[r][idx],i('chevron-right',16))))
 const categories=Object.keys(kinds).filter(k=>raw.some(d=>d.kind===k))
 const allRooms=[...new Set([...ds.map(d=>d.room),...sources])]
 
 const clockButton=btn('t-more',a.sleep,'进入待机时钟',i('moon',16),'待机')
 const groupTabs=(names,selected,fn)=>E('div','t-segs',...names.map((label,n)=>btn(selected===n?'t-chosen':'',()=>fn(n),label)))
 const activeRooms=[...new Set(active.map(d=>d.room).filter(name=>name&&name!=='未分配'))]
 const unavailable=ds.filter(d=>d.offline)
 const liveSummary=m.online?active.length+' 台开启':'连接中断'
 // Keep this summary independent of the device list filters.
 function overview(){
  const groups=new Map()
  for(const d of active){
   if(!groups.has(d.room))groups.set(d.room,[])
   groups.get(d.room).push(d)
  }
  const readout=d=>{
   if(d.features)return d.live.length===1?readout(d.live[0]):d.live.length+' 项开启'
   if(u.pending?.has(d.id))return '响应中'
   if(d.kind==='camera')return d.state==='recording'?'录像中':'传输中'
   if(d.kind==='media_player')return d.playing?'播放中':d.state==='paused'?'已暂停':status(d)
   if(d.kind==='cover'&&['opening','closing'].includes(d.state))return d.state==='opening'?'打开中':'闭合中'
   if(d.range&&Number.isFinite(d.v))return d.v+(d.unit||(d.kind==='climate'?'°':'%'))
   return status(d)
  }
  const item=d=>{
   const value=readout(d),label=d.room+d.name+' · '+value
   return h('button',{type:'button',className:'hub-reading fp-'+d.kind,key:d.id,'data-reading':d.id,
    'aria-label':label,title:label,onClick:e=>a.detail(d.id,e.currentTarget)},i(d.icon,19),value)
  }
  return h('section',{className:'hub-overview t-pane','aria-label':'全屋概览'},
   E('div','hub-caption',E('h2','','全屋概览'),E('small','',liveSummary)),
   active.length?E('div','hub-track',...Array.from(groups,([name,items])=>
    h('div',{className:'hub-cluster',key:name},
     btn('hub-room',()=>a.ui({scope:'active',hubRoom:u.hubRoom===name?null:name}),name+'已开启设备',name),
     ...items.map(item)))):
    E('small','hub-none',!m.online?'等待重新连接':ds.length?'暂无开启的设备':'等待设备接入'))
 }
 function hub(){
  const scope=u.scope||'active',room=u.hubRoom
  const source=scope==='all'?ds:scope==='offline'?unavailable:active
  const filtered=room?source.filter(d=>d.room===room):source
  const areas=[...new Set(ds.map(d=>d.room).filter(n=>n&&n!=='未分配'))]
  const section=(key,label,count)=>h('button',{key,type:'button','aria-pressed':String(scope===key),
   'aria-label':label,onClick:()=>a.ui({scope:key,hubRoom:null})},label,E('span','',count))
  const batch=(op,label,icon)=>{
   const count=roomTargets(raw,areas,op).length
   return h('button',{type:'button','aria-label':label,disabled:!count||!m.online||!!m.readOnly||!!u.pending?.size,
    onClick:()=>a.group(areas,op,'全屋')},i(icon,17),label,E('small','',count))
  }
  const card=d=>{
   const busy=u.pending?.has(d.id),disabled=!!(busy||d.offline||!m.online||m.readOnly)
   const enabled=d.on&&!d.offline,full=d.room+d.name
   const detail=e=>a.detail(d.id,e.currentTarget.parentElement)
   if(d.features)return h('article',{className:'hub-card hub-multi t-pane'+(enabled?' is-live':'')+(d.offline?' is-offline':''),key:d.id,'data-device':d.id},
    btn('hub-main',detail,full+'详情',E('span','hub-glyph fp-'+d.kind,i(d.icon,22)),
     E('span','hub-copy',E('small','',d.room),E('strong','',d.name),E('small','',status(d))),i('chevron-right',15)))
   const action=(label,op,value,content=label,blocked=false,cls='')=>h('button',{type:'button',className:cls,
    'aria-label':full+label,disabled:disabled||blocked,onClick:toggle(op,d,value)},content)
   let quick=null
   if(enabled&&d.range&&Number.isFinite(d.v)&&['climate','light','media_player','fan'].includes(d.kind)){
    const inc=d.kind==='climate'?d.step||1:d.kind==='fan'?Math.max(1,d.step||1):d.kind==='light'?10:5
    const step=d.kind==='fan'&&inc===1?10:inc
    const value=dir=>Math.max(d.min,Math.min(d.max,Number((d.v+dir*step).toFixed(2))))
    quick=E('div','hub-step',action('降低','set',value(-1),'−',d.v<=d.min),
     E('b','',d.v+(d.unit||'')),action('升高','set',value(1),'＋',d.v>=d.max))
   }
   let auxiliary=null
   if(d.kind==='media_player'&&enabled){
    const next=d.playing?'pause':'play'
    if(d.transport?.includes(next))auxiliary=action(d.playing?'暂停':'播放','transport',next)
   }else if(d.kind==='cover'&&d.stop&&['opening','closing'].includes(d.state)){
    auxiliary=action('停止','stop')
   }else if(d.kind==='vacuum'){
    const next=d.state==='cleaning'?'pause':'start'
    if(d.clean?.includes(next)&&d.state!=='returning')auxiliary=action(next==='start'?'清扫':'暂停','clean',next)
   }
   const label=d.kind==='cover'?(enabled?'合上':'打开'):(enabled?'关闭':'开启')
   const sub=busy?'等待响应':d.kind==='camera'&&!d.offline?({recording:'录像中',streaming:'传输中',idle:'待机'}[d.state]||'可查看'):
    d.kind==='media_player'&&d.playing&&enabled?'播放中 · '+status(d):
    d.kind==='cover'&&enabled&&d.state==='closing'?'闭合中':status(d)
   return h('article',{className:'hub-card t-pane'+(enabled?' is-live':'')+(d.offline?' is-offline':''),key:d.id,'data-device':d.id},
    btn('hub-main',detail,full+'详情',E('span','hub-glyph fp-'+d.kind,i(d.icon,22)),
     E('span','hub-copy',E('small','',d.room),E('strong','',d.name),E('small','',sub+timeLeft(d))),i('chevron-right',15)),
    E('div','hub-controls',quick,auxiliary,d.toggle!==false?action(label,'toggle',undefined,label,false,'hub-toggle'):
     btn('hub-toggle',detail,full+'控制',d.kind==='camera'?'查看':'详情')))
  }
  return E('section','hub-live',
   E('div','hub-head',E('div','',E('h1','','家庭中枢'),E('p','',m.online?activeRooms.length+' 个房间有设备开启':'连接中断 · 暂停控制',m.readOnly?' · 只读':'')),
    alerts.length>0&&btn('hub-attention',()=>a.go(4,{focus:'alerts'}),'查看家庭提醒',i('circle-alert',16),alerts.length+' 条提醒',i('chevron-right',14))),
   overview(),
   E('div','hub-batch',batch('dark','全屋关灯','lightbulb'),batch('climateOff','关闭空调','snowflake')),
   E('div','hub-toolbar',E('div','hub-tabs',
    section('active','已开启',m.online?active.length:'—'),section('all','全部设备',ds.length),section('offline','不可用',unavailable.length)),
    room&&btn('hub-clear',()=>a.ui({hubRoom:null}),'清除房间筛选',room,i('x',16))),
   !m.online?blank('连接已中断，恢复连接后自动更新。'):
    filtered.length?E('div','hub-grid',...filtered.map(card)):
    E('div','hub-empty t-pane',i('house',28),E('h2','',!ds.length?'暂未接入设备':room?room+'暂无开启的设备':
     scope==='offline'?'所有设备均可用':'当前没有开启的设备'),
     ds.length>0&&btn('t-more',()=>a.ui({scope:'all',hubRoom:null}),'查看全部设备','查看全部设备',i('chevron-right',15))))
 }
 let page=[]
 const isMap=u.p===0&&u.mapMode
 let compactStats
 if(u.p===0){
  const ac=active.filter(d=>matches(d,'climate',true)).length
  const statusBar=E('div','t-stats',
    metric(temp,'室内温度','thermometer',()=>a.go(1,{mode:2})),
    metric( humidity,'室内湿度','droplets',()=>a.go(1,{mode:3})),
    metric(lights+' 盏','灯光开启','lightbulb',()=>a.go(1,{mode:1,kind:'light',only:true})),
    metric(raw.some(d=>d.kind==='climate')?ac+' 台':null,'空调运行','snowflake',()=>a.go(1,{mode:1,kind:'climate',only:true})),
    metric(m.online?active.length+' 台':'离线','已开启设备','layout-dashboard',()=>a.go(2)))
  const alertsStrip=E('div','t-strip',memberButton,
    doors.length>0&&btn('t-alert',()=>a.go(4,{focus:'alerts'}),'未关门窗',i('door-open',16),doors.length+' 扇未关'),
    issues.length>0&&btn('t-alert',()=>a.go(4,{focus:'alerts'}),'异常提醒',i('circle-alert',16),issues.length+' 条提醒'))
  const welcome=E('div','t-welcome',E('div','t-date',dateStr,'  ·  ',timeStr),
    E('h1','',greeting+'，欢迎回家'),m.weather&&E('div','t-weather',i('cloud-sun',22),m.weather))
  const deck=E('div','t-deck',title('快捷场景',jump(3,'全部')),scenes(),
    h('small',{className:'t-recommend',role:'status'},
     selected?i('history',13):suggested&&i('sparkles',13),
     selected?(m.demo?'已模拟执行':'已提交')+'「'+selected.name+'」':
      suggested&&(members.length&&members.every(x=>x.state==='away')?'全员离家 · 推荐':'当前时段推荐')+'「'+suggested.name+'」'))
  const favorites=E('div','t-favourites',title('常用设备',E('div','t-actions',btn('t-more',()=>a.ui({editing:!u.editing}),u.editing?'完成':'编辑'),!u.editing&&jump(1,'房间'))),
    u.editing?E('div','t-edit',E('small','','拖动左上角排序，或点按前移、后移'),E('div','t-grid',...favs.map(editTile)),
     title('添加设备'),E('div','t-adds',...ds.filter(d=>!favs.includes(d)).map(d=>btn('t-pane',()=>a.star(d.id),'添加 '+d.room+d.name,'＋ '+d.room+' · '+d.name)),favs.length===ds.length&&E('small','','已添加所有设备'))):tiles(favs))
  const rail=E('div','t-rail',deck,alertsStrip)
  if(isMap){
   compactStats=statusBar
   page=[boardView(h,u,{...m,devices:ds},a,{E,i,btn,text,status,deck,alertsStrip,allRooms,targets:(_,areas,op)=>roomTargets(raw,areas,op)})]
  }else page=[E('div','t-board',E('div','t-summary',welcome,statusBar),rail,favorites)]
 }else if(u.p===1){
  const rooms=['全部',...allRooms],mode=u.mode||0,kind=u.kind||'all'
  page=[E('div','t-between',groupTabs(['按房间','按设备','温度','湿度'],mode,n=>a.ui({mode:n,room:'全部',kind:'all',only:false,roomEdit:false})),
    mode===0&&btn('t-more',()=>a.ui({roomEdit:!u.roomEdit}),u.roomEdit?'完成':'编辑'))]
  if(mode===0){
   page.push(E('div','t-filters',...rooms.map(r=>btn(u.room===r?'t-chosen':'',()=>a.ui({room:r}),r))),
    ...allRooms.filter(r=>u.room==='全部'||u.room===r).map(roomBlock))
   if(!allRooms.length)page.push(blank('暂无可用房间'))
  }else if(mode===1){
   const subset=(u.only?active:ds).filter(d=>kind==='all'||matches(d,kind,u.only))
   page.push(E('div','t-filters',...['all',...categories].map(k=>btn(kind===k?'t-chosen':'',()=>a.ui({kind:k}),kinds[k]||'全部'))),
    title((kinds[kind]||'全部设备')+' · '+subset.length,btn('t-more',()=>a.ui({only:!u.only}),u.only?'显示全部':'只看开启')),
    subset.length?tiles(subset):blank(u.only?'当前没有开启的设备':'暂无匹配设备'))
  }else page.push(sources.some(r=>climate[r][mode-2])?climateList(mode-2):blank('未接入该环境传感器'))
 }else if(u.p===2){
  page=[hub()]
 }else if(u.p===3){
  const smart=u.smart||0
  page=[groupTabs(['场景','自动化','记录'],smart,n=>a.ui({smart:n})),E('div','t-space')]
  if(!smart)page.push(scenes(true))
  else if(smart===1)page.push(...[E('small','',rs.filter(r=>r.on).length+' 个已启用 · '+rs.length+' 个自动化'),...rs.map(r=>E('div','t-pane t-rule',text(r.name,r.offline?'不可用':'最近触发 · '+r.last),btn('t-circle',toggle('run',r),'执行'+r.name,i('play',16)),btn('t-switch '+(r.on?'t-yes':''),toggle('rule',r),(r.on?'停用':'启用')+r.name,E('span','')))),!rs.length&&blank('暂无自动化')])
  else page.push(activity())
 }else{
  const people=members.length>0&&E('div','',title('家庭成员'),peopleView())
  const notices=E('div','',title('异常提醒'),alertsView(alerts))
  const guide=E('div','t-pane t-list',
    row('待机时钟',clockButton,'moon'),
    row('自动待机',groupTabs(['关闭','1 分','5 分','15 分'],[0,1,5,15].indexOf(u.idle||0),n=>a.ui({idle:[0,1,5,15][n]})),'history'),
    row('屏幕常亮',btn('t-more',a.wakeLock,u.awake?'关闭常亮':'开启常亮'),'lightbulb'),
    sources.length>0&&row('首页温湿度',groupTabs(sources,sources.indexOf(ref),n=>a.ui({source:sources[n]})),'thermometer'),
    row('启动页',groupTabs(['首页','家庭中枢'],u.start===2?1:0,n=>a.ui({start:n?2:0})),'layout-dashboard'))
  page=[u.focus==='members'?people:notices,u.focus==='members'?notices:people,title('家庭控制台'),guide,
   title('户型图'),E('div','t-pane t-list',row('首页',btn('t-more',a.setMode,'切换首页布局',u.mapMode?'户型图 · 切换':'卡片 · 切换'),'panels-top-left'),
    row('布局',u.custom?'本机户型':'示例户型'),btn('t-more',a.importPlan,'导入户型码'),
    u.custom&&btn('t-more',a.clearPlan,'恢复示例户型'),
    E('small','t-private','户型仅保存在此浏览器。设备位置为示意，点房间可查看完整列表。')),
   title('外观'),E('div','t-pane t-list',row('壁纸',segments(['暮色','海蓝','夜幕','自动'],u.pics?.$home?-1:u.theme,'theme'),'image'),row('本机照片',gallery(),'image'),E('small','t-private','自动壁纸跟随时段与天气。选择预设会移除本机自定义壁纸。')),
   title('连接状态'),E('div','t-pane t-list',row('Home Assistant',m.demo?'演示 · 未连接':m.online?'已连接':'连接中断','radio'),row('可控设备',ds.length,'blocks'),row('不可用',ds.filter(x=>x.offline).length,'circle-alert')),
   m.demo&&btn('t-pane t-wide',a.reset,'还原演示数据'),!m.demo&&btn('t-pane t-wide',a.exit,'退出登录')]
 }
 function deviceDetail(d,live,val,ratio,isFav){
  const k=d.kind,disabled=d.offline||!m.online||!!m.readOnly,canTime=(m.demo||d.timerId)&&['light','climate','fan','media_player'].includes(k)
  const run=(op,v)=>()=>a.act(op,d.id,v)
  const pick=(op,list,current,lookup=labels)=>E('div','t-choices',...list.map(v=>btn(current===v?'t-chosen':'',run(op,v),lookup[v]||String(v))))
  const info=u.pending?.has(d.id)?'等待设备响应':status(d)
  const power=d.toggle===false?E('span','t-circle',i(d.icon,27)):btn('t-big '+(live?'t-lit':''),run('toggle'),d.on?'关闭设备':'开启设备',i(d.icon,35))
  const slider=d.range&&!d.offline&&E('div','t-slider',h('input',{type:'range',min:d.min,max:d.max,step:d.step,defaultValue:val,key:d.id+val,'aria-label':d.name+'调节',disabled:disabled||undefined,style:{'--fill':ratio+'%'},onInput:e=>a.slide(d,e.currentTarget)}),E('div','t-title',E('small','',d.min+d.unit),E('small','',d.max+d.unit)))
  let controls=[],hero=power
  if((!u.quick||k==='camera'||k==='vacuum')&&!d.offline){
   if(k==='light'){
    if(d.rangeK){
     const options=[2700,4000,6000].map(n=>Math.min(d.rangeK[1],Math.max(d.rangeK[0],n)))
     controls.push(E('div','t-choices',...[...new Set(options)].map(v=>btn(!d.color&&d.kelvin===v?'t-chosen':'',run('kelvin',v),v+' K'))))
    }
    if(d.rgb)controls.push(E('div','t-colors',...['#ff9a58','#ff6384','#b69aff','#54bcff','#59e0bc'].map((v,n)=>btn(d.color===v?'t-check':'',run('color',v),['琥珀','玫瑰','丁香','天蓝','薄荷'][n],h('span',{style:{background:v}})))))
   }
   if(k==='climate'){
    if(d.range){
     const bump=dir=>run('set',+Math.min(d.max,Math.max(d.min,val+dir*d.step)).toFixed(2))
     hero=E('div','t-thermostat',btn('t-circle',bump(-1),'降低温度','−'),h('div',{className:'t-dial',style:{'--angle':ratio*2.7+'deg'}},E('strong','t-num',val+(d.unit||'°'))),btn('t-circle',bump(1),'升高温度','＋'))
     if(d.toggle!==false)controls.push(btn('t-soft',run('toggle'),live?'关闭空调':'开启空调'))
    }
    if(d.modes?.length)controls.push(pick('mode',d.modes,d.mode))
    if(d.speeds?.length&&live)controls.push(pick('speed',d.speeds,d.speed))
   }
   if(k==='cover'&&d.range){
    hero=h('div',{className:'t-window',style:{'--fold':(100-(d.on?ratio:0))*.5+'%'}},E('span',''),E('span',''))
    controls.push(E('div','t-choices',btn('',run('set',0),'全关'),d.stop&&btn('',run('stop'),'暂停'),btn('',run('set',50),'半开'),btn('',run('set',100),'全开')))
   }
   if(k==='fan'&&d.swing!=null)controls.push(btn('t-soft',run('swing',!d.swing),d.swing?'停止摇头':'开启摇头'))
   if(k==='media_player'){
    controls.push(d.title&&E('div','t-playing',i('speaker',18),d.title),pick('transport',(d.transport||[]).filter(v=>v!==(d.playing?'play':'pause')),null,{prev:'上一首',next:'下一首',pause:'暂停',play:'播放'}))
   }
   if(k==='camera'&&a.camera){
    controls.push(u.picture&&h('img',{className:'t-camera',src:u.picture,alt:d.name+' 最近画面'}),
     btn('t-soft',()=>a.camera(d.id),u.previewing?'停止预览':'查看画面'),
     u.picture&&btn('t-soft',()=>a.full(),'全屏查看'),E('small','','预览约每 3 秒刷新，退出详情即停止'))
   }
   if(k==='vacuum')controls.push(d.battery!=null&&E('small','','剩余电量 '+d.battery+'%'),pick('clean',d.clean||[],null,{start:'清扫',pause:'暂停',return:'回充'}))
  }
  const presets=u.quick&&d.range&&!disabled&&E('div','t-presets',...quickValues(d).map(x=>btn('t-circle',run('set',x),x+d.unit)))
  return E('div','t-detail t-'+k+(live?' t-running':''),!parent.features&&E('small','',d.room),E('h2','',shortNames?.get(d.id)||d.name),hero,
    E('strong','t-value',info),slider,presets,...controls,
    canTime&&!disabled&&(d.on||d.deadline>0)&&E('div','t-timebox',E('small','',d.deadline?'定时关闭'+timeLeft(d):'定时关闭'),
     E('div','t-choices',...[15,30,60].map(x=>btn('',run('timer',x),x+' 分')),!!d.deadline&&btn('',run('timer',0),'取消定时'))),
    E('small','',disabled?(m.readOnly?'只读模式':'无法操作'):isFav?'已收藏到首页':'点按星标添加到首页'))
 }
 const d=raw.find(x=>x.id===u.id),parent=byEntity.get(u.id),isFav=d&&favs.includes(parent)
 const shortNames=parent?.features&&featureLabels(parent)
 const functions=parent?.features&&E('div','t-functions',...parent.features.map(x=>
  h('button',{type:'button',key:x.id,'data-function':x.id,'aria-pressed':String(d===x),
   onClick:()=>a.chooseFeature(x.id)},text(shortNames.get(x.id),u.pending?.has(x.id)?'等待响应':status(x)))))
 let overlay
 if(d||u.confirm){
  const live=d?.on&&!d.offline
  const val=d?.v??d?.min??0,ratio=d?(val-d.min)/(d.max-d.min)*100:0
  overlay=h('div',{className:'t-dim',onClick:e=>{if(e.target===e.currentTarget)a.close()}},
   h('div',{className:'t-panel'+(u.quick?' t-quick':''),role:'dialog','aria-modal':true,'aria-label':d?parent.name:'确认操作'},
   E('div','t-title',d?btn('t-circle',()=>a.star(parent.id),isFav?'取消收藏':'添加收藏',i('star',19),isFav&&E('b','t-dot')):E('span',''),parent?.features&&E('strong','t-device-title',(parent.room&&parent.room!=='未分配'?parent.room+' · ':'')+parent.name),btn('t-circle t-close',a.close,'关闭详情',i('x'))),
   functions,d?deviceDetail(d,live,val,ratio,isFav):
   E('div','t-detail',E('h2','',u.confirm.name),u.confirm.group&&E('div','t-affected',...u.confirm.targets.map(x=>E('span','',Array.isArray(u.confirm.room)&&u.confirm.room.length>1?x.area+' · '+x.name:x.name))),E('p','',u.confirm.group?(m.demo?'演示模式。':'真实设备。')+(u.confirm.op==='lights'?'仅开启上列灯光。':u.confirm.op==='dark'?'仅关闭上列灯光。':u.confirm.op==='climateOff'?'仅关闭上列空调。':'仅关闭列表内的灯光、空调、风扇和影音设备。'):'这会控制真实家庭设备。请确认是否执行。'),btn('t-wide t-lit',a.accept,'确认执行'),btn('t-wide',a.close,'取消'))))
 }
 const skin=u.theme===3?' t-sky-'+daylight(m,hour):''
 const background=[h('canvas',{className:'t-art','aria-hidden':true}),u.pics?.$home&&h('img',{className:'t-custom',alt:'',src:u.pics.$home}),E('div','t-haze')]
 if(u.sleeping)return E('div','t-frame t-hue'+u.theme+skin,...background,btn('t-rest',a.wake,'唤醒控制台',
   E('div','t-rest-info',dateStr),E('strong','t-rest-time',timeStr),E('div','t-rest-info',m.weather||'Taco Home',temp&&' · 室内 '+temp),
   E('small','',m.demo?'演示模式 · 轻触唤醒':'轻触唤醒')))
 return E('div','t-frame t-hue'+u.theme+skin+(isMap?' fp-frame':''),
 ...background,isMap&&!u.pics?.$home&&E('div','fp-dusk'),
 h('div',{className:'t-content'+(isMap?' fp-home':''),inert:overlay?true:undefined},
 E('header','t-top',E('strong','',i('house',22),'Taco Home'),compactStats,
 u.p===0&&btn('fp-mode',a.setMode,isMap?'切换到卡片':'切换到户型',i(isMap?'blocks':'panels-top-left',17),isMap?'卡片':'户型'),
 btn('t-badge',()=>a.go(4),'连接状态',E('b',m.demo?'':m.online?'t-green':'t-red'),m.demo?'演示模式':m.online?(m.readOnly?'只读模式':'已连接'):'已断开')),
 E('nav','t-nav t-pane',...tabs.map((t,n)=>h('button',{
  key:t,type:'button',className:u.p===n?'t-active':'',onClick:()=>a.go(n),
  title:t,'aria-label':t,'aria-current':u.p===n?'page':undefined
 },i(icons[n],27)))),
 E('main','t-page',u.p!==0&&u.p!==2&&E('h1','',tabs[u.p]),...page)),overlay,h('div',{'aria-live':'polite',className:'t-toast'},u.msg))
}
function controller(root,h,render,settings={}){
 let m=settings.model||demo(),u={p:0,room:'全部',theme:0,id:null,confirm:null,msg:'',favs:deviceCards(m.devices).cards.slice(0,6).map(d=>d.id)}
 const planKey='taco-plan:v1',bindingKey=planKey+':areas',viewKey=planKey+':view'
 const wide=typeof matchMedia==='function'?matchMedia('(min-width:960px) and (min-height:541px) and (orientation:landscape)'):null
 let code,mode,bindings={}
 try{
  code=localStorage.getItem(planKey)
  mode=localStorage.getItem(viewKey)
  const saved=JSON.parse(localStorage.getItem(bindingKey))
  if(saved&&typeof saved==='object')bindings=Object.fromEntries(Object.entries(saved).filter(([,n])=>typeof n==='string'&&n!=='未分配'))
 }catch{}
 const incoming=typeof location==='object'&&location.hash?.startsWith('#plan=')?location.hash.slice(6):''
 if(decodePlan(incoming)){
  code=incoming;mode='plan'
  try{
   localStorage.setItem(planKey,code);localStorage.setItem(viewKey,mode)
   history.replaceState(history.state,'',location.pathname+location.search)
  }catch{}
 }
 const custom=decodePlan(code)
 Object.assign(u,{plan:custom||decodePlan(samplePlan),custom:!!custom,bindings,zone:null,zoom:1,panX:0,panY:0,
  mapMode:mode?mode==='plan':!!wide?.matches})
 u.art=planArt(u.plan,null)
 if(m.demo)planDemo(m,u.plan)
 const resize=()=>{if(!mode){u.mapMode=!!wide.matches;u.zone=null;u.art=planArt(u.plan,null)}fitZoom(1);paint()}
 wide?.addEventListener?.('change',resize)
 function setMode(){
  mode=u.mapMode?'cards':'plan'
  try{localStorage.setItem(viewKey,mode)}catch{}
  u.art=planArt(u.plan,null)
  fitZoom(1)
  ui({mapMode:mode==='plan',zone:null,editing:false})
 }
 function bind(id,room){
  if(room)u.bindings[id]=room
  else delete u.bindings[id]
  try{localStorage.setItem(bindingKey,JSON.stringify(u.bindings))}catch{notice('仅本次生效')}
  paint()
 }
 function selectRoom(id,node){
  if(u.zone===id)return dismissRoom()
  const from=node.getBoundingClientRect(),swap=!!u.zone
  u.art=planArt(u.plan,id)
  ui({zone:id})
  requestAnimationFrame(()=>{
   if(cleaned||u.zone!==id)return
   const pop=find('.fp-pop')
   if(!pop)return
   const b=pop.getBoundingClientRect()
   pop.querySelector('.fp-close')?.focus({preventScroll:true})
   if(!motion()||!pop.animate)return
   const mobile=window.innerWidth<960||window.innerHeight<=540||window.innerHeight>window.innerWidth
   const dx=from.left+from.width/2-b.left-b.width/2,dy=from.top+from.height/2-b.top-b.height/2
   const start=swap?'translateY(8px)':mobile?'translateY(90%)':'translate('+dx+'px,'+dy+'px) scale('+Math.min(.85,from.width/b.width)+','+Math.min(.85,from.height/b.height)+')'
   pop.animate([{opacity:0,transform:start},{opacity:1,transform:'none'}],{duration:swap?160:300,easing:'cubic-bezier(.18,.8,.28,1)'})
  })
 }
 function dismissRoom(){
  const id=u.zone
  if(!id)return
  u.art=planArt(u.plan,null);ui({zone:null})
  requestAnimationFrame(()=>{if(!cleaned&&!u.zone)find('[data-zone="'+id+'"]')?.focus({preventScroll:true})})
 }
 // Keep zoom local to the plan. Update the transform in place during gestures.
 const points=new Map()
 let gesture
 function fitZoom(z,x=0,y=0){
  u.zoom=Math.max(1,Math.min(3,z))
  const node=find('.fp-map')
  const edge=size=>Math.max(0,(u.zoom-1)*(size||0)/2)
  const clamp=(n,v)=>Math.min(v,Math.max(-v,n))
  u.panX=clamp(x,edge(node?.offsetWidth));u.panY=clamp(y,edge(node?.offsetHeight))
  if(node)node.style.transform='translate('+u.panX+'px,'+u.panY+'px) scale('+u.zoom+')'
 }
 function beginMap(e){
  const node=e.target.closest('.fp-viewport')
  if(!node||e.button!==0)return false
  points.set(e.pointerId,[e.clientX,e.clientY])
  if(points.size===1){
   gesture={x:e.clientX,y:e.clientY,px:u.panX,py:u.panY}
   return false
  }
  release()
  const [p,q]=[...points.values()]
  const b=node.getBoundingClientRect()
  gesture={dist:Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1])),z:u.zoom,
   dx:(p[0]+q[0]-b.left-b.right)/2-u.panX,dy:(p[1]+q[1]-b.top-b.bottom)/2-u.panY,
   midX:b.left+b.width/2,midY:b.top+b.height/2,moved:true}
  suppressUntil=Date.now()+600
  return true
 }
 function moveMap(e){
  if(!points.has(e.pointerId)||!gesture)return false
  points.set(e.pointerId,[e.clientX,e.clientY])
  const [p,q]=[...points.values()],g=gesture
  if(g.dist&&q){
   const z=Math.max(1,Math.min(3,g.z*Math.hypot(p[0]-q[0],p[1]-q[1])/g.dist))
   fitZoom(z,(p[0]+q[0])/2-g.midX-g.dx*z/g.z,(p[1]+q[1])/2-g.midY-g.dy*z/g.z)
  }else if(!g.dist&&(g.moved||Math.hypot(p[0]-g.x,p[1]-g.y)>8)){
   g.moved=true;release();fitZoom(u.zoom,g.px+p[0]-g.x,g.py+p[1]-g.y)
  }
  return !!g.moved
 }
 function endMap(e){
  if(!points.delete(e.pointerId))return
  if(gesture?.moved){
   suppressUntil=Date.now()+480
   if(!points.size)paint()
  }
  if(!points.size)gesture=null
 }
 const localKey='taco-home:v2:'+(m.demo?'demo':'ha')
 const stored=preferences(localKey)
 Object.assign(u,{theme:stored.theme,pics:stored.pics,source:stored.source,start:stored.start,p:incoming?0:stored.start,idle:stored.idle,mode:0,only:false,kind:'all',smart:0})
 const timerKey=localKey+':timers'
 function saveTimers(){
  if(!m.demo)return
  const timers=m.devices.filter(d=>d.deadline&&d.on).map(d=>[d.id,d.deadline,d.v])
  try{localStorage.setItem(timerKey,JSON.stringify(timers))}catch{}
 }
 if(m.demo)try{
  for(const [id,t,v] of JSON.parse(localStorage.getItem(timerKey)||'[]')){
   const d=m.devices.find(x=>x.id===id)
   if(d&&Number.isFinite(t)&&t<=Date.now()+3600000&&Number.isFinite(v)){d.deadline=t;d.on=true;d.v=Math.min(d.max,Math.max(d.min,v))}
  }
  if(expire(m,Date.now()))saveTimers()
 }catch{}
 if(stored.favs)u.favs=stored.favs
 let layoutSet=!!stored.favs,press=null,sort=null,suppressUntil=0
 function persist(){
  try{localStorage.setItem(localKey,JSON.stringify({theme:u.theme,pics:u.pics,source:u.source,idle:u.idle,start:u.start,favs:layoutSet?u.favs:null}));return true}
  catch{return false}
 }
 function changePhoto(room,src){
  if(cleaned)return
  const old=u.pics,key=room||'$home'
  u.pics={...old,[key]:src}
  if(!src)delete u.pics[key]
  if(!persist()){u.pics=old;notice('本机存储不可用，请检查空间或使用较小的照片');return}
  notice(src?'已在本机保存背景':'已恢复预设背景')
 }
 const find=s=>root.querySelector(s),motion=()=>typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches
 let origin=null,msgTimer,pageTimer,clock,dragging=false,cleaned=false
 const locks=new Set();u.pending=locks
 let lastTouch=Date.now(),lastMinute=Math.floor(Date.now()/60000),screen=null
 const touchTime=()=>{lastTouch=Date.now()}
 function wake(){touchTime();ui({sleeping:false})}
 function sleep(){
  if(u.id||u.confirm||u.zone||dragging||sort||u.editing||u.roomEdit||press)return
  clearTimeout(pageTimer);ui({sleeping:true})
 }
 async function wakeLock(){
  if(screen){await screen.release();return}
  try{
   const token=await navigator.wakeLock.request('screen')
   if(cleaned){await token.release();return}
   screen=token;ui({awake:true})
   token.addEventListener('release',()=>{screen=null;if(!cleaned)ui({awake:false})})
  }catch{notice('当前浏览器无法保持屏幕常亮')}
 }
 function tick(){
  if(cleaned)return
  if(document.hidden&&u.previewing){stopCamera();paint()}
  const now=Date.now(),minute=Math.floor(now/60000)
  if(expire(m,now)){
   saveTimers();record('定时关闭已执行');if(!u.sleeping)notice('已模拟定时关闭')
  }
  if(!u.sleeping&&u.idle&&now-lastTouch>=u.idle*60000)sleep()
  if(minute!==lastMinute){
   lastMinute=minute
   if(u.sleeping||(!u.id&&!u.confirm&&!u.editing&&u.p===0)||m.devices.some(x=>x.deadline))paint()
  }
 }
 function record(name){
  m.logs.unshift({name,last:new Date().toLocaleTimeString('zh-CN')});m.logs.length=Math.min(50,m.logs.length)
 }
 function paint(){
  if(cleaned||dragging||sort||press||points.size)return
  render(renderHome(h,u,m,a))

  if(!settings.icons)requestAnimationFrame(()=>{if(cleaned)return;let canvas=find('canvas');if(canvas&&!canvas.dataset.ready){landscape(canvas);canvas.dataset.ready='1'}})
  let c=find('canvas')
  if(c&&!c.dataset.ready){landscape(c);c.dataset.ready='1'}
  settings.icons?.()
 }
 function ui(change){
  Object.assign(u,change)
  if('theme' in change)delete u.pics.$home
  if('favs' in change)layoutSet=true
  if(['theme','favs','source','idle','start'].some(k=>k in change)&&!persist())notice('无法写入本机，仅本次生效')
  else paint()
 }
 function notice(msg){clearTimeout(msgTimer);ui({msg});msgTimer=setTimeout(()=>ui({msg:''}),2300)}
 function go(p,options={}){clearTimeout(pageTimer);if(p===u.p&&!Object.keys(options).length)return
  const swap=()=>{u.art=planArt(u.plan,null);fitZoom(1);ui({p,zone:null,editing:false,mode:0,roomEdit:false,room:"全部",kind:"all",smart:0,scope:"active",hubRoom:null,only:false,focus:"",...options});const page=find('.t-page');if(settings.scroll)settings.scroll();if(motion())page?.animate?.([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:175,easing:'ease-out'})}
  if(!motion())return swap()
  find('.t-page')?.animate?.([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:105,easing:'ease-out'})
  pageTimer=setTimeout(swap,105)
 }
 function fly(back){
  const target=find('.t-panel')
  if(!origin||!target?.animate||!motion())return
  const to=target.getBoundingClientRect(),t='translate('+(origin.left-to.left)+'px,'+(origin.top-to.top)+'px) scale('+origin.width/to.width+','+origin.height/to.height+')'
  const anim=target.animate([{transform:t,borderRadius:'25px',opacity:.68},{transform:'none',borderRadius:'32px',opacity:1}],{duration:back?295:415,direction:back?'reverse':'normal',easing:back?'cubic-bezier(.7,0,.85,.45)':'cubic-bezier(.17,.84,.23,1)',fill:'both'})
  return anim
 }
 function detail(id,el,quick=false){
  clearTimeout(pageTimer);origin=el.getBoundingClientRect()
  const box=root.getBoundingClientRect()
  root.style.setProperty('--anchor',Math.max(22,Math.min(box.height-400,Math.max(-box.top+12,origin.top-box.top-140)))+'px')
  const card=deviceCards(m.devices).byEntity.get(id)
  if(card?.features)quick=false
  ui({id,quick});requestAnimationFrame(()=>{if(!cleaned&&u.id===id){fly(false);find('.t-close')?.focus({preventScroll:true})}})
 }
 let currentRequest=null,cameraTick
 function stopCamera(){
  clearTimeout(cameraTick);currentRequest?.abort();currentRequest=null
  if(u.picture)URL.revokeObjectURL(u.picture)
  u.picture=null;u.previewing=false
 }
 function camera(id){
  if(u.previewing){stopCamera();paint();return}
  if(!settings.camera||!m.online||u.id!==id||document.hidden)return
  const request=currentRequest=new AbortController()
  ui({previewing:true})
  async function refresh(){
   if(cleaned||request.signal.aborted||u.id!==id)return
   try{
    const url=await settings.camera(id,request.signal)
    if(request.signal.aborted||u.id!==id){URL.revokeObjectURL(url);return}
    if(u.picture)URL.revokeObjectURL(u.picture)
    ui({picture:url});cameraTick=setTimeout(refresh,3000)
   }catch{if(!request.signal.aborted){stopCamera();notice('无法获取摄像头画面')}}
  }
  refresh()
 }
 function close(){
  stopCamera()
  dragging=false
  const id=deviceCards(m.devices).byEntity.get(u.id)?.id;const done=()=>{
   origin=null;ui({id:null,confirm:null,quick:false})
   if(!id)return
   const item=Array.from(root.querySelectorAll('[data-device]')).find(node=>node.dataset.device===id)
   item?.querySelector('button')?.focus({preventScroll:true})
  }
  const anim=id&&fly(true);if(anim)anim.finished.then(done,done);else done()
 }
 async function act(op,id,value,approved=false){
  const item=[...m.devices,...m.scenes,...m.rules].find(x=>x.id===id)
  if(!item||item.offline||!m.online)return notice('当前不可用，未发送操作')
  if(m.readOnly)return notice('当前为只读模式，未发送操作')
  if(op==='scene'&&m.scenes.some(s=>locks.has(s.id)))return notice('正在提交场景，请稍候')
  if(locks.has(id))return notice('等待设备响应')
  if(!m.demo&&!approved&&['scene','run','rule'].includes(op)){
   clearTimeout(pageTimer);origin=null;root.style.setProperty('--anchor',Math.max(30,Math.min(root.offsetHeight-335,-root.getBoundingClientRect().top+90))+'px');ui({id:null,confirm:{op,id,value,name:item.name,wasOn:item.on}});find('.t-close')?.focus({preventScroll:true});return
  }
  const action=({toggle:item.on?'关闭':'开启',scene:'场景',run:'运行',rule:item.on?'停用':'启用',timer:value?value+' 分后关闭':'取消定时',set:'调至 '+value+(item.unit||''),clean:'清扫控制'})[op]||'调节'
  const name=item.name+' · '+action
  if(m.demo){
   perform(m,op,id,value)
   if(op==='scene')u.activeScene=id
   if(!['scene','run'].includes(op))record(name)
   saveTimers()
   if(op==='scene'&&u.p===0)paint()
   else if(['scene','run','timer'].includes(op))notice('已模拟 · '+name)
   else paint()
   return
  }
  const result=await sendChecked(op,item,value)
  if(cleaned)return
  if(op==='scene'&&result==='已提交'&&m.online)u.activeScene=id
  record(name+' · '+result)
  notice(item.name+' · '+result)
 }
 async function sendChecked(op,item,value){
  const id=item.id
  if(!m.online||m.readOnly||locks.has(id))return '未发送'
  locks.add(id);paint()
  let timer
  try{
   await Promise.race([settings.send(op,item,value),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error()),8500)})])
   if(!['toggle','set','rule','timer','mode','speed','swing','kelvin'].includes(op))return '已提交'
   for(let n=0;n<16&&!cleaned&&m.online;n++){
    const d=[...m.devices,...m.rules].find(x=>x.id===id)
    if(!d||d.offline)break
    if(op==='timer'?(value?d.deadline>Date.now()&&Math.abs(d.deadline-Date.now()-value*60000)<15000:!d.deadline):
      op==='set'?(Math.abs(d.v-value)<=(d.kind==='climate'?0.1:1)&&(d.on||value===0)):
      ['toggle','rule'].includes(op)?d.on!==item.on:d[op]===value)return '状态已确认'
    await new Promise(r=>setTimeout(r,250))
   }
   return '未确认，请检查设备'
  }catch{return '未确认，请检查设备'}finally{clearTimeout(timer);locks.delete(id);paint()}
 }
 function slide(d,input){
  if(m.readOnly||!m.online){input.value=d.v;notice('当前无法调节');return}
  dragging=true;
  const v=Number(input.value)
  input.style.setProperty('--fill',(v-d.min)/(d.max-d.min)*100+'%')
  const out=find('.t-value');if(out)out.textContent=v+d.unit
  const pct=(v-d.min)/(d.max-d.min)
  const dial=find('.t-dial'),num=find('.t-num'),windowView=find('.t-window')
  if(dial&&num){num.textContent=v+(d.unit||'°');dial.style.setProperty('--angle',pct*270+'deg')}
  if(windowView)windowView.style.setProperty('--fold',(1-pct)*50+'%')
  input.onchange=()=>{
   input.onchange=null;dragging=false
   if(!cleaned&&m.online&&u.id===d.id)act('set',d.id,v)
   else paint()
  }
 }
 function group(room,op,label=room){
  if(!m.online||m.readOnly)return notice('当前无法操作设备')
  const targets=roomTargets(m.devices,room,op).map(({id,name,room:area})=>({id,name,area}))
  if(!targets.length)return notice('没有需要操作的设备')
  clearTimeout(pageTimer)
  ui({confirm:{name:label+' · '+(op==='lights'?'开灯':op==='dark'?'关灯':op==='climateOff'?'关闭空调':'一键关闭'),targets,group:true,room,op}})
  requestAnimationFrame(()=>find('.t-close')?.focus({preventScroll:true}))
 }
 async function runGroup(c){
  if(!m.online||m.readOnly)return notice('当前无法操作设备')
  const valid=roomTargets(m.devices,c.room,c.op)
  const targets=c.targets.map(t=>valid.find(d=>d.id===t.id&&d.name===t.name&&d.room===t.area))
  if(targets.some(d=>!d||locks.has(d.id)))return notice('房间状态有变化，请重新确认')
  if(m.demo){
   targets.forEach(d=>perform(m,'toggle',d.id))
   saveTimers();record(c.name)
   notice('已模拟操作 '+targets.length+' 台设备');return
  }
  const result=await Promise.all(targets.map(d=>sendChecked('toggle',d)))
  const summary='已确认 '+result.filter(x=>x==='状态已确认').length+' / '+targets.length+' 台设备'
  record(c.name+' · '+summary);notice(summary)
 }
 function applyPlan(code){
  const plan=decodePlan(code||samplePlan)
  if(!plan)return notice('户型码无效，保留原布局')
  try{
   if(code)localStorage.setItem(planKey,code)
   else localStorage.removeItem(planKey)
   localStorage.removeItem(bindingKey);localStorage.setItem(viewKey,'plan')
  }catch{return notice('本机存储不可用')}
  mode='plan'
  if(m.demo){m.devices=m.devices.filter(d=>!d.id.includes('.sample_'));planDemo(m,plan)}
  ui({custom:!!code,bindings:{},plan,mapMode:true,zone:null,art:planArt(plan,null)})
  go(0)
 }
 const a={ui,go,setMode,selectRoom,dismissRoom,bind,
  importPlan:()=>{const input=window.prompt('粘贴户型码或包含户型码的链接，将替换本机布局和区域关联')
   if(input)applyPlan(input.trim().split('#plan=').pop())},
  clearPlan:()=>{if(window.confirm('移除本机户型与区域关联？'))applyPlan('')},
  detail,close,act,slide,group,wake,sleep,wakeLock,camera:settings.camera?camera:null,
  full:()=>{const node=find('.t-camera');if(node?.requestFullscreen)node.requestFullscreen().catch(()=>notice('此浏览器不支持图片全屏'));else notice('此浏览器不支持图片全屏')},
  photo:room=>choosePhoto(room,src=>changePhoto(room,src),notice),clearPic:room=>changePhoto(room,null),
  chooseFeature:id=>{if(id!==u.id){stopCamera();ui({id,quick:false})}},
  star:id=>{
   const ids=deviceCards(m.devices).favorites(u.favs)
   ui({favs:ids.includes(id)?ids.filter(x=>x!==id):[id,...ids]})
  },
  move:(from,to)=>ui({favs:ordered(deviceCards(m.devices).favorites(u.favs),from,to)}),
  accept:()=>{let c=u.confirm;if(!c)return;ui({confirm:null});if(c.group)return runGroup(c);if(c.op==='rule'&&[...m.rules,...m.devices].find(x=>x.id===c.id)?.on!==c.wasOn)return notice('状态已变化，请重新操作');act(c.op,c.id,c.value,true)},exit:settings.exit,reset:()=>{m=planDemo(demo(),u.plan);saveTimers();ui({p:0,room:'全部',editing:false,activeScene:null});notice('已还原设备，保留外观和收藏')}}
 let touch
 function release(){
  if(press)clearTimeout(press.timer)
  press=null
 }
 function clearSort(){
  if(!sort)return
  const {card,target,raf}=sort
  cancelAnimationFrame(raf)
  card.classList.remove('t-moving');card.style.transform=''
  target?.classList.remove('t-drop');sort=null
 }
 function cancel(){
  const pending=!!(sort||dragging||points.size);points.clear();gesture=null
  release();clearSort();dragging=false;touch=null
  if(pending)paint()
 }
 const key=e=>{if(e.key==='Escape'){if(u.sleeping)return wake();cancel();if(u.id||u.confirm)close();else if(u.zone)dismissRoom();else if(u.editing)ui({editing:false})}}
 function place(){
  if(!sort)return
  const {card,x,y,dx,dy,originY}=sort
  const target=document.elementFromPoint(x,y)?.closest('[data-sort]')
  card.style.transform='translate('+(x-dx)+'px,'+(y-dy+window.scrollY-originY)+'px) scale(1.025)'
  sort.target?.classList.remove('t-drop')
  sort.target=target&&root.contains(target)&&target!==card?target:null
  sort.target?.classList.add('t-drop')
 }
 function scrollDrag(){
  if(!sort)return
  const y=sort.y
  const speed=y<62?-7:y>window.innerHeight-92?7:0
  if(speed){window.scrollBy(0,speed);place()}
  sort.raf=requestAnimationFrame(scrollDrag)
 }
 function down(e){
  if(beginMap(e))return
  if(!e.isPrimary||e.button!==0)return
  const t=e.target
  suppressUntil=0
  touch=t.closest('.t-panel')&&t.tagName!=='INPUT'?[e.clientX,e.clientY]:null
  if(u.editing&&t.closest('.t-grip')){
   e.preventDefault()
   const card=t.closest('[data-sort]')
   sort={card,id:e.pointerId,dx:e.clientX,dy:e.clientY,x:e.clientX,y:e.clientY,originY:window.scrollY}
   root.setPointerCapture?.(e.pointerId)
   card.classList.add('t-moving');scrollDrag();return
  }
  const tile=t.closest('[data-device],[data-pin]')
  if(!tile||u.id||u.confirm||u.editing)return
  press={x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
   press=null
   if(!root.contains(tile)||cleaned)return
   suppressUntil=Date.now()+900
   points.clear();gesture=null
   detail(tile.dataset.device||tile.dataset.pin,tile,true)
  },430)}
 }
 function move(e){
  if(moveMap(e))return
  if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9){release();suppressUntil=Date.now()+500}
  if(sort&&sort.id===e.pointerId){sort.x=e.clientX;sort.y=e.clientY;place()}
 }
 function up(e){
  endMap(e)
  if(press?.id===e.pointerId)release()
  if(sort&&sort.id===e.pointerId){
   move(e)
   const from=sort.card.dataset.sort,to=sort.target?.dataset.sort
   clearSort();suppressUntil=Date.now()+400
   if(to)a.move(from,to);else paint()
   return
  }
  if(touch&&e.clientY-touch[1]>85&&Math.abs(e.clientX-touch[0])<60&&u.id)close()
  touch=null
 }
 function block(e){
  if(e.type==='contextmenu'?!!e.target.closest('.t-device,.t-grip,[data-pin],.fp-line'):e.detail!==0&&Date.now()<suppressUntil){
   e.preventDefault();e.stopImmediatePropagation()
  }else if(e.type==='click'&&u.zone&&!u.id&&!u.confirm&&!e.target.closest('button,.fp-pop,.t-dim'))dismissRoom()
 }
 const events={keydown:key,pointercancel:cancel,pointerdown:down,pointermove:move,pointerup:up,contextmenu:block,click:block}
 for(const [type,fn] of Object.entries(events))root.addEventListener(type,fn,true)
 window.addEventListener('blur',cancel)
 window.addEventListener('pointerup',release)
 window.addEventListener('pointerup',endMap)
 const activityEvents=['keydown','pointerdown','pointermove','wheel','touchstart']
 for(const ev of activityEvents)window.addEventListener(ev,touchTime,{passive:true})
 document.addEventListener('visibilitychange',tick)
 clock=setInterval(tick,1000)
 paint()
 return {update(data){if(u.previewing&&(!data.online||!data.devices.some(d=>d.id===u.id&&!d.offline)))stopCamera();if(!data.online||!data.devices.some(d=>d.id===u.id)){dragging=false;u.id=null;origin=null}
 if(!data.online){release();clearSort();u.confirm=null;u.activeScene=null}
 if(!layoutSet&&data.devices.length)u.favs=deviceCards(data.devices).cards.slice(0,6).map(d=>d.id)
 m={...data,logs:m.logs};paint()},destroy(){cleaned=true;stopCamera();release();clearSort()
  for(const [type,fn] of Object.entries(events))root.removeEventListener(type,fn,true)
  window.removeEventListener('blur',cancel);window.removeEventListener('pointerup',release)
  window.removeEventListener('pointerup',endMap);wide?.removeEventListener?.('change',resize)
  clearInterval(clock);screen?.release().catch(()=>{})
  for(const ev of activityEvents)window.removeEventListener(ev,touchTime)
  document.removeEventListener('visibilitychange',tick)
  clearTimeout(msgTimer);clearTimeout(pageTimer)
 }}
}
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
mount()
