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
function demo(){
 const names=[
 ['light','落地灯','客厅',76,'lamp-floor',15],['climate','空调','客厅',25,'snowflake',640],['cover','纱帘','客厅',45,'blinds',0],['media_player','音响','客厅',0,'speaker',22],
 ['light','床头灯','卧室',32,'lamp',8],['fan','循环扇','书房',0,'fan',25],['light','主灯','餐厅',0,'lightbulb',32],['light','阅读灯','书房',0,'lamp-desk',12],['switch','咖啡机','餐厅',0,'plug',850],['climate','空调','卧室',0,'snowflake',580]]
 const devices=names.map(([kind,name,room,v,icon,w],i)=>({id:kind+'.demo_'+i,kind,name,room,on:v>0,v:v||(kind==='climate'?26:60),icon,w,range:!['switch'].includes(kind),min:kind==='climate'?16:0,max:kind==='climate'?30:100,unit:kind==='climate'?'°C':'%',step:1}))
 const scenes=['回家','离家','观影','睡眠'].map((name,i)=>({id:'s'+i,name,icon:['house','door-open','clapperboard','moon'][i],desc:['客厅亮灯，空调设为 25°C','关闭灯光和电器，合上纱帘','调暗落地灯，合帘并开启音响','关闭客厅设备，床头灯调至 10%'][i]}))
 const rules=['日落时打开落地灯','早晨 07:30 拉开纱帘','离家时关闭所有灯光'].map((name,i)=>({id:'r'+i,name,on:i!==1,last:['今天 17:48','昨天 07:30','昨天 08:26'][i]}))
 const series=[[.3,.25,.2,.2,.24,.31,.55,.76,.62,.5,.36,.52,.68,.58,.5,.61,.66,.78,.94,.98,.76,.44,.35,.27],[8.2,9.4,7.3,8.1,10.7,11.1,9.8],[63,52,71,64,16],[255,244,267,272,331,409,438,464,396,308,283,266]]
 return {demo:true,online:true,devices,scenes,rules,series,climate:{'客厅':['24.5°C','58%'],'卧室':['23.8°C','56%'],'书房':['24.1°C','60%'],'餐厅':['25.0°C','55%']},weather:'晴间多云  23°',indoor:'24.5°C',humidity:'58%',power:null,logs:[],version:'演示模式'}
}
function perform(m,op,id,value){
 const d=m.devices.find(x=>x.id===id)
 if(op==='toggle'&&d){
  d.on=!d.on
  if(d.on&&d.range&&d.v===0)d.v=d.prev||60
 }
 if(op==='set'&&d){if(d.v>0)d.prev=d.v;d.v=Math.max(d.min,Math.min(d.max,value));d.on=d.v>0}
 if(op==='scene'){
  const index=m.scenes.findIndex(x=>x.id===id)
  const changes=[{0:80,1:25,2:85,4:0},{0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0},{0:15,2:0,3:35,6:0},{0:0,1:0,2:0,3:0,4:10,5:0,6:0,7:0,8:0}][index]
  Object.entries(changes).forEach(([n,v])=>{if(v)perform(m,'set',m.devices[n].id,v);else m.devices[n].on=false})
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
function roomTargets(devices,room,op){
 return devices.filter(d=>d.room===room&&!d.offline&&d.toggle!==false&&
  (op==='lights'?d.kind==='light'&&!d.on:d.on&&['light','climate','fan','media_player'].includes(d.kind)))
}
function preferences(key){
 try{
  const p=JSON.parse(localStorage.getItem(key))||{}
  const favs=Array.isArray(p.favs)?[...new Set(p.favs.filter(x=>typeof x==='string'))]:null
  const pics=Object.fromEntries(Object.entries(p.pics||{}).filter(([key,v])=>typeof v==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v)))
  return {theme:[0,1,2].includes(p.theme)?p.theme:0,favs,pics}
 }catch{return {theme:0,pics:{},favs:null}}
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
 const tabs=['首页','房间','场景','能耗','自动化','中枢'],icons=['house','panels-top-left','sparkles','zap','workflow','server']
 const {devices:ds,scenes:ss,rules:rs}=m
 const active=ds.filter(d=>d.on&&!d.offline)
 const lights=active.filter(d=>d.kind==='light').length
 const watts=m.demo?Math.round(active.reduce((w,d)=>w+d.w*(d.kind==='light'?d.v/100:1),87)):m.power
 const toggle=(op,d,v)=>()=>a.act(op,d.id,v)
 const status=d=>d.offline?'不可用':!d.on?'已关闭':d.range&&d.v!=null?({climate:'设定 ',cover:'开启 ',media_player:'音量 ',light:'亮度 ',fan:'风速 '}[d.kind]||'')+d.v+d.unit:'已开启'
 const favs=u.favs.map(id=>ds.find(d=>d.id===id)).filter(Boolean)
 const editTile=(d,n)=>h('div',{className:'t-pane t-sort',key:d.id,'data-sort':d.id},
  E('div','t-sort-top',h('button',{type:'button','aria-label':'拖动排序 '+d.name,className:'t-grip'},'⠿'),btn('t-remove',()=>a.star(d.id),'移除 '+d.name,i('x',17))),
  text(d.name,d.room),E('div','t-sort-moves',n>0&&btn('',()=>a.move(d.id,favs[n-1].id),'前移 '+d.name,'前移'),n+1<favs.length&&btn('',()=>a.move(d.id,favs[n+1].id),'后移 '+d.name,'后移')))
 const tile=d=>h('div',{className:'t-device t-pane '+(d.on&&!d.offline?'t-on':'')+(d.offline?' t-dead':''),key:d.id,'data-device':d.id},
  btn('t-main',e=>a.detail(d.id,e.currentTarget.parentElement),d.room+d.name+'详情',E('span','t-kicker',d.room,i('chevron-right',14)),text(d.name,status(d))),
  d.toggle===false?E('span','t-circle t-power',i(d.icon,23)):btn('t-circle t-power',toggle('toggle',d),(d.on?'关闭':'开启')+d.name,i(d.icon,23)))
 const tiles=arr=>arr.length?E('div','t-grid',...arr.map(tile)):blank('暂无设备，在房间中选择设备并收藏。')
 const scenes=(all=false)=>ss.length?E('div',all?'t-grid t-fullsc':'t-scenes',...ss.slice(0,all?ss.length:4).map((s,n)=>btn('t-pane t-sc',toggle('scene',s),s.name,E('span','t-sico t-c'+n%4,i(s.icon,20)),all?text(s.name,s.desc||'点按执行'):s.name))):blank('暂无可用场景')
 const jump=(page,label)=>btn('t-more',()=>a.go(page),label,label,i('chevron-right',15))
 const segments=(items,value,key)=>E('div','t-segs',...items.map((s,n)=>btn(value===n?'t-chosen':'',()=>a.ui({[key]:n,sample:null}),s)))
 const gallery=(room='')=>{
  const pic=u.pics?.[room||'$home']
  return E('div','t-photo-menu',btn('t-circle',()=>a.photo(room),room?'更换'+room+'背景':'选择自定义壁纸',i('image',18)),pic&&btn('t-circle',()=>a.clearPic(room),room?'恢复'+room+'背景':'恢复默认壁纸',i('x',16)))
 }
 const roomBlock=r=>{
  const arr=ds.filter(d=>d.room===r),cl=m.climate?.[r]||[]
  const count=arr.filter(d=>d.on&&!d.offline).length
  const meta=[...cl.filter(Boolean),count+' / '+arr.length+' 开启'].join('  ·  ')
  const group=(op,label)=>{const count=roomTargets(ds,r,op).length
   return h('button',{type:'button',className:'t-group','aria-label':r+label,disabled:!count||!m.online||!!m.readOnly,onClick:()=>a.group(r,op)},label)}
  return E('div','t-room',E('div','t-banner',h('img',{className:'t-back',alt:'',src:u.pics?.[r]||roomArt(r)}),
   E('div','t-banner-head',E('h2','',r),gallery(r)),E('div','t-meta',meta),
   E('div','t-actions',group('lights','开灯'),group('off','一键关闭'))),tiles(arr))
 }
 let page=[]
 if(u.p===0){
  page=[E('div','t-welcome',E('div','t-date',new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(when),'  ·  ',when.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})),
    E('h1','',greeting+'，欢迎回家'),m.weather&&E('div','t-weather',i('cloud-sun',24),m.weather)),
    E('div','t-stats',...[[m.indoor,'室内温度','thermometer'],[m.humidity,'室内湿度','droplets'],[lights+' 盏','灯光开启','lightbulb'],[watts==null?null:watts+' W',m.demo?'当前功率':'电表功率','zap']].filter(x=>x[0]!=null).map(([v,n,ic])=>btn('',()=>a.go(ic==='zap'?3:1),n,i(ic,18),E('span','',v,E('small','',n))))),
    title('快捷场景',jump(2,'全部')),scenes(),title('常用设备',E('div','t-actions',btn('t-more',()=>a.ui({editing:!u.editing}),u.editing?'完成':'编辑'),!u.editing&&jump(1,'房间'))),
    u.editing?E('div','t-edit',E('small','','拖动左上角排序，或点按前移、后移'),E('div','t-grid',...favs.map(editTile)),
     title('添加设备'),E('div','t-adds',...ds.filter(d=>!u.favs.includes(d.id)).map(d=>btn('t-pane',()=>a.star(d.id),'添加 '+d.room+d.name,'＋ '+d.room+' · '+d.name)),favs.length===ds.length&&E('small','','已添加所有设备'))):tiles(favs)]
 }else if(u.p===1){
  const rooms=['全部',...new Set(ds.map(d=>d.room))]
  page=[E('div','t-segs',...rooms.map(s=>btn(u.room===s?'t-chosen':'',()=>a.ui({room:s}),s))),...rooms.slice(1).filter(r=>u.room==='全部'||r===u.room).map(roomBlock)]
  if(!ds.length)page.push(blank('没有匹配的可控实体'))
 }else if(u.p===2){
  page=[scenes(true),title('本次操作'),m.logs.length?E('div','t-pane t-list',...m.logs.slice(0,6).map(x=>row(x.name,x.last,'history'))):blank('尚未执行场景或自动化')]
 }else if(u.p===3){
  let data=m.series[u.period]||[],j=u.sample??data.length-1
  const label=n=>[String(n).padStart(2,'0')+':00','周'+'一二三四五六日'[n],'第 '+(n+1)+' 周',n+1+' 月'][u.period]
  page=[E('div','t-pane t-list',row(m.demo?'当前功率':'电表功率',watts==null?'未指定电表':watts+' W','zap')),
   title('用电趋势'),data.length?E('div','t-pane t-chart',segments(['日','周','月','年'],u.period,'period'),E('h2','',label(j)+'  ·  '+data[j]+' kWh'),
    E('div','t-bars',...data.map((v,n)=>btn(n===j?'t-pick':'',()=>a.ui({sample:n}),label(n)+' '+v+' 千瓦时',h('span',{style:{height:Math.max(2,v*100/Math.max(...data))+'%'}})))),
    E('div','t-title',E('small','',label(0)),E('small','','合计 '+data.reduce((x,y)=>x+y,0).toFixed(2)+' kWh'),E('small','',label(data.length-1)))):blank('未接入历史用电统计')]
 }else if(u.p===4){
  page=[E('small','',rs.filter(r=>r.on).length+' 个已启用 · '+rs.length+' 个自动化'),...rs.map(r=>E('div','t-pane t-rule',text(r.name,r.offline?'不可用':'最近触发 · '+r.last),btn('t-circle',toggle('run',r),'执行'+r.name,i('play',16)),btn('t-switch '+(r.on?'t-yes':''),toggle('rule',r),(r.on?'停用':'启用')+r.name,E('span','')))),!rs.length&&blank('暂无自动化')]
 }else{
  page=[E('div','t-pane t-list',row('Home Assistant',m.demo?'演示 · 未连接':m.online?'已连接':'连接中断','radio'),row('可控实体',ds.length,'blocks'),row('不可用',ds.filter(x=>x.offline).length,'circle-alert'),row('Taco · 存储','未接入','hard-drive'),row('Tailscale','未检测','globe')),
   title('外观'),E('div','t-pane t-list',row('壁纸',segments(['暮色','海蓝','夜幕'],u.pics?.$home?-1:u.theme,'theme'),'image'),row('本机照片',gallery(),'image'),E('small','t-private','照片仅保存在当前浏览器。选择预设壁纸可移除自定义照片。')),m.demo&&btn('t-pane t-wide',a.reset,'还原演示数据'),!m.demo&&btn('t-pane t-wide',a.exit,'退出登录')]
 }
 const d=ds.find(x=>x.id===u.id),isFav=d&&u.favs.includes(d.id)
 let overlay
 if(d||u.confirm){
  const k=d?.kind,live=d?.on&&!d.offline
  const val=d?.v??d?.min??0,ratio=d?(val-d.min)/(d.max-d.min)*100:0
  overlay=h('div',{className:'t-dim',onClick:e=>{if(e.target===e.currentTarget)a.close()}},
   h('div',{className:'t-panel'+(u.quick?' t-quick':''),role:'dialog','aria-modal':true,'aria-label':d?d.name:'确认操作'},
   E('div','t-title',d?btn('t-circle',()=>a.star(d.id),isFav?'取消收藏':'添加收藏',i('star',19),isFav&&E('b','t-dot')):E('span',''),btn('t-circle t-close',a.close,'关闭详情',i('x'))),
   d?E('div','t-detail',E('small','',d.room),E('h2','',d.name),
    d.toggle===false?E('span','t-circle',i(d.icon,26)):btn('t-big '+(live?'t-lit':''),toggle('toggle',d),d.on?'关闭设备':'开启设备',i(d.icon,38)),
    E('strong','t-value',status(d)),
    d.range&&!d.offline&&E('div','t-slider',h('input',{type:'range',min:d.min,max:d.max,step:d.step,defaultValue:val,key:d.id+val,'aria-label':d.name+'调节',style:{'--fill':ratio+'%'},onInput:e=>a.slide(d,e.currentTarget)}),E('div','t-title',E('small','',d.min+d.unit),E('small','',d.max+d.unit))),
    u.quick&&d.range&&!d.offline?E('div','t-presets',...[.2,.5,.8].map(x=>{
     const value=+Math.min(d.max,d.min+Math.round((d.max-d.min)*x/d.step)*d.step).toFixed(2)
     return btn('t-circle',()=>a.act('set',d.id,value),value+d.unit)
    })):E('small','',isFav?'已收藏到首页':'点按星标添加到首页')):
   E('div','t-detail',E('h2','',u.confirm.name),u.confirm.group&&E('div','t-affected',...u.confirm.targets.map(x=>E('span','',x.name))),E('p','',u.confirm.group?(m.demo?'演示模式。':'真实设备。')+(u.confirm.op==='lights'?'仅开启上列灯光。':'跳过插座、窗帘和离线设备。'):'这会控制真实家庭设备。请确认是否执行。'),btn('t-wide t-lit',a.accept,'确认执行'),btn('t-wide',a.close,'取消'))))
 }
 return E('div','t-frame t-hue'+u.theme,
 h('canvas',{className:'t-art','aria-hidden':true}),u.pics?.$home&&h('img',{className:'t-custom',alt:'',src:u.pics.$home}),E('div','t-haze'),
 h('div',{className:'t-content',inert:overlay?true:undefined},
 E('header','t-top',E('strong','',i('house',22),'Taco Home'),btn('t-badge',()=>a.go(5),'中枢状态',E('b',m.demo?'':m.online?'t-green':'t-red'),m.demo?'演示模式':m.online?(m.readOnly?'只读模式':'已连接'):'已断开')),
 E('nav','t-nav t-pane',...tabs.map((t,n)=>btn(u.p===n?'t-active':'',()=>a.go(n),t,i(icons[n],21),E('span','',t)))),
 E('main','t-page',u.p!==0&&E('h1','',tabs[u.p]),...page)),overlay,h('div',{'aria-live':'polite',className:'t-toast'},u.msg))
}
function controller(root,h,render,settings={}){
 let m=settings.model||demo(),u={p:0,room:'全部',theme:0,period:1,sample:null,id:null,confirm:null,msg:'',favs:m.devices.slice(0,6).map(d=>d.id)}
 const localKey='taco-home:v2:'+(m.demo?'demo':'ha')
 const stored=preferences(localKey)
 u.theme=stored.theme;u.pics=stored.pics
 if(stored.favs)u.favs=stored.favs
 let layoutSet=!!stored.favs,press=null,sort=null,suppressUntil=0
 function persist(){
  try{localStorage.setItem(localKey,JSON.stringify({theme:u.theme,pics:u.pics,favs:layoutSet?u.favs:null}));return true}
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
 const locks=new Set()
 function paint(){
  if(cleaned||dragging||sort||press)return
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
  if(('theme' in change||'favs' in change)&&!persist())notice('无法写入本机，仅本次生效')
  else paint()
 }
 function notice(msg){clearTimeout(msgTimer);ui({msg});msgTimer=setTimeout(()=>ui({msg:''}),2300)}
 function go(p){clearTimeout(pageTimer);if(p===u.p)return
  const swap=()=>{ui({p,editing:false});const page=find('.t-page');if(settings.scroll)settings.scroll();if(motion())page?.animate?.([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:175,easing:'ease-out'})}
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
  ui({id,quick});requestAnimationFrame(()=>{if(!cleaned&&u.id===id){fly(false);find('.t-close')?.focus({preventScroll:true})}})
 }
 function close(){
  dragging=false
  const id=u.id;const done=()=>{origin=null;ui({id:null,confirm:null,quick:false});Array.from(root.querySelectorAll('[data-device]')).find(node=>node.dataset.device===id)?.querySelector('button')?.focus({preventScroll:true})}
  const anim=id&&fly(true);if(anim)anim.finished.then(done,done);else done()
 }
 async function act(op,id,value,approved=false){
  const item=[...m.devices,...m.scenes,...m.rules].find(x=>x.id===id)
  if(!item||item.offline||!m.online)return notice('当前不可用，未发送操作')
  if(m.readOnly)return notice('当前为只读模式，未发送操作')
  if(locks.has(id))return notice('等待设备响应')
  if(!m.demo&&!approved&&(['scene','run','rule'].includes(op)||['switch','cover'].includes(item.kind))){
   clearTimeout(pageTimer);origin=null;root.style.setProperty('--anchor',Math.max(30,Math.min(root.offsetHeight-335,-root.getBoundingClientRect().top+90))+'px');ui({id:null,confirm:{op,id,value,name:item.name,wasOn:item.on}});find('.t-close')?.focus({preventScroll:true});return
  }
  if(m.demo){perform(m,op,id,value);if(op==='scene'||op==='run')notice('已模拟执行 · '+item.name);else paint();return}
  locks.add(id)
  let timer
  try{
   await Promise.race([settings.send(op,item,value),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error()),8500)})])
   if(['scene','run'].includes(op))m.logs.unshift({name:item.name,last:new Date().toLocaleTimeString('zh-CN')})
   notice('指令已提交 · '+item.name)
  }catch{notice('未确认执行结果，请检查设备状态')}finally{clearTimeout(timer);locks.delete(id)}
 }
 function slide(d,input){
  if(m.readOnly||!m.online){input.value=d.v;notice('当前无法调节');return}
  dragging=true;
  const v=Number(input.value)
  input.style.setProperty('--fill',(v-d.min)/(d.max-d.min)*100+'%')
  const out=find('.t-value');if(out)out.textContent=v+d.unit
  input.onchange=()=>{
   input.onchange=null;dragging=false
   if(!cleaned&&m.online&&u.id===d.id)act('set',d.id,v)
   else paint()
  }
 }
 function group(room,op){
  if(!m.online||m.readOnly)return notice('当前无法操作设备')
  const targets=roomTargets(m.devices,room,op).map(({id,name})=>({id,name}))
  if(!targets.length)return notice('没有需要操作的设备')
  clearTimeout(pageTimer)
  ui({confirm:{name:room+' · '+(op==='lights'?'开灯':'一键关闭'),targets,group:true,room,op}})
  requestAnimationFrame(()=>find('.t-close')?.focus({preventScroll:true}))
 }
 async function runGroup(c){
  if(!m.online||m.readOnly)return notice('当前无法操作设备')
  const valid=roomTargets(m.devices,c.room,c.op)
  const targets=c.targets.map(t=>valid.find(d=>d.id===t.id&&d.name===t.name))
  if(targets.some(d=>!d||locks.has(d.id)))return notice('房间状态有变化，请重新确认')
  if(m.demo){
   targets.forEach(d=>perform(m,'toggle',d.id))
   notice('已模拟操作 '+targets.length+' 台设备');return
  }
  const result=await Promise.all(targets.map(async d=>{
   let timer;locks.add(d.id)
   try{
    if(!m.online||m.readOnly)return false
    await Promise.race([settings.send('toggle',d),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error()),8500)})])
    return true
   }catch{return false}finally{clearTimeout(timer);locks.delete(d.id)}
  }))
  notice('已提交 '+result.filter(Boolean).length+' / '+targets.length+' 台设备的指令')
 }
 const a={ui,go,detail,close,act,slide,group,
  photo:room=>choosePhoto(room,src=>changePhoto(room,src),notice),clearPic:room=>changePhoto(room,null),
  star:id=>ui({favs:u.favs.includes(id)?u.favs.filter(x=>x!==id):[id,...u.favs]}),
  move:(from,to)=>ui({favs:ordered(u.favs,from,to)}),
  accept:()=>{let c=u.confirm;if(!c)return;ui({confirm:null});if(c.group)return runGroup(c);if(['rule','toggle'].includes(c.op)&&[...m.rules,...m.devices].find(x=>x.id===c.id)?.on!==c.wasOn)return notice('状态已变化，请重新操作');act(c.op,c.id,c.value,true)},exit:settings.exit,reset:()=>{m=demo();ui({p:0,room:'全部',editing:false,sample:null});notice('已还原设备，保留外观和收藏')}}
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
  const pending=!!(sort||dragging)
  release();clearSort();dragging=false;touch=null
  if(pending)paint()
 }
 const key=e=>{if(e.key==='Escape'){cancel();if(u.id||u.confirm)close();else if(u.editing)ui({editing:false})}}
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
  const tile=t.closest('[data-device]')
  if(!tile||u.id||u.confirm||u.editing)return
  press={x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
   press=null
   if(!root.contains(tile)||cleaned)return
   suppressUntil=Date.now()+900
   detail(tile.dataset.device,tile,true)
  },430)}
 }
 function move(e){
  if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9){release();suppressUntil=Date.now()+500}
  if(sort&&sort.id===e.pointerId){sort.x=e.clientX;sort.y=e.clientY;place()}
 }
 function up(e){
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
  if(e.type==='contextmenu'?!!e.target.closest('.t-device,.t-grip'):e.detail!==0&&Date.now()<suppressUntil){
   e.preventDefault();e.stopImmediatePropagation()
  }
 }
 const events={keydown:key,pointercancel:cancel,pointerdown:down,pointermove:move,pointerup:up,contextmenu:block,click:block}
 for(const [type,fn] of Object.entries(events))root.addEventListener(type,fn,true)
 window.addEventListener('blur',cancel)
 window.addEventListener('pointerup',release)
 clock=setInterval(()=>{if(u.p===0&&!u.id&&!u.confirm)paint()},60000)
 paint()
 return {update(data){if(!data.online||!data.devices.some(d=>d.id===u.id)){dragging=false;u.id=null;origin=null}
 if(!data.online){release();clearSort();u.confirm=null}
 if(!layoutSet&&!m.devices.length&&data.devices.length)u.favs=data.devices.slice(0,6).map(d=>d.id)
 m={...data,logs:m.logs};paint()},destroy(){cleaned=true;release();clearSort()
  for(const [type,fn] of Object.entries(events))root.removeEventListener(type,fn,true)
  window.removeEventListener('blur',cancel);window.removeEventListener('pointerup',release)
  clearInterval(clock);clearTimeout(msgTimer);clearTimeout(pageTimer)
 }}
}
function mount(){
 const paths={
 house:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 'panels-top-left':'M3 4H21V20H3Z M3 10H21M10 10V20',
 sparkles:'M10 4Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 4Z M18 2V8 M15 5H21 M19 16V22 M16 19H22',
 zap:'M14 2 4 14H11L10 22 20 10H13Z',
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
   if(k==='style')for(const [name,value] of Object.entries(v))node.style.setProperty(name,value)
   else if(k==='defaultValue')node.value=v
   else if(k.startsWith('on'))node.addEventListener(k.slice(2).toLowerCase(),v)
   else node.setAttribute(k==='className'?'class':k,v)
  }
  for(const child of kids)if(child!=null&&child!==false)node.append(child)
  return node
 }
 controller(host,h,tree=>host.replaceChildren(tree),{icons:()=>{},scroll:()=>window.scrollTo(0,0)})
}
mount()
