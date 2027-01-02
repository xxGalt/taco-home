import {samplePlan,decodePlan,planArt,planDemo} from './src/plan.js'
import {featureLabels,deviceCards,demo,perform,renderHome,controller,ordered,roomTargets,preferences,recommend,daylight,warnings,quickValues,expire} from './src/ui.js'
import {adapt,command} from './src/adapter.js'
function check(demo,perform,adapt,command,renderHome,controller){
 const results=[]
 const ok=(v,label)=>{if(!v)throw Error(label);results.push(label)}
 const m=demo(),ds=m.devices
 perform(m,'scene','s2');ok(ds[0].v===15&&!ds[2].on&&ds[3].on,'观影联动')
 perform(m,'scene','s1');ok(ds.every(d=>!d.on),'离家')
 perform(m,'scene','s3');ok(ds[4].v===10&&ds[4].on&&!ds[0].on,'睡眠')
 perform(m,'scene','s0');ok(ds[1].on&&ds[1].v===25&&ds[2].v===85,'回家')
 perform(m,'set',ds[1].id,42);ok(ds[1].v===30,'空调上限')
 perform(m,'set',ds[0].id,0);ok(!ds[0].on,'亮度 0')
 perform(m,'run','r0');ok(ds[0].on,'执行自动化')
 perform(m,'rule','r0');ok(!m.rules[0].on,'停用自动化')
 const data=adapt({'light.a':{state:'on',attributes:{brightness:102,supported_color_modes:['brightness']}},'lock.d':{state:'locked'},'switch.a':{state:'unavailable'},'climate.a':{state:'cool',attributes:{temperature:25,supported_features:1}},'cover.a':{state:'open',attributes:{supported_features:7}},'automation.a':{state:'on'}},{'light.a':'书房'})
 ok(data.devices.length===4&&!data.devices.some(d=>d.kind==='lock'),'门锁排除')
 ok(data.devices[0].room==='书房'&&data.devices[0].v===40,'房间和亮度映射')
 ok(command('set',data.devices[0],25)[2].brightness_pct===25,'灯光指令')
 ok(command('set',data.devices[2],24)[2].temperature===24,'空调指令')
 ok(command('set',data.devices[3],40)[2].position===40,'窗帘指令')
 ok(command('run',data.rules[0])[2].skip_condition===false,'遵守自动化条件')
 const blocked=(...args)=>{try{command(...args);return false}catch{return true}}
 ok(blocked('toggle',data.devices[1]),'不可用实体')
 ok(blocked('set',data.devices[0],125),'越界拦截')
 ok(blocked('toggle',{id:'lock.a'}),'禁止门锁指令')
 const h=(tag,props,...children)=>({tag,props,children})
 for(const model of [m,data,adapt({})]){
  const u={p:0,theme:0,room:'全部',favs:model.devices.map(d=>d.id)}
  for(let p=0;p<5;p++){
   u.p=p
   const view=renderHome(h,u,model,{})
   if(!JSON.stringify(view).includes('t-page'))throw Error('Page '+p)
  }
  for(const d of model.devices){u.id=d.id;if(!JSON.stringify(renderHome(h,u,model,{})).includes('t-panel'))throw Error('Panel')}
 }
 ok(true,'演示、真实映射和空数据渲染')
 const fresh=demo()
 const lamp=fresh.devices[0]
 perform(fresh,'set',lamp.id,35);perform(fresh,'set',lamp.id,0);perform(fresh,'toggle',lamp.id)
 ok(lamp.on&&lamp.v===35,'零亮度再开启恢复前值')
 const ids=['a','b','c']
 ok(ordered(ids,'a','c').join('')==='bca'&&ids.join('')==='abc','拖动排序')
 ok(ordered(ids,'c','a').join('')==='cab'&&ordered(ids,'c','z')===ids,'反向排序和无效目标')
 const room=fresh.devices.map(d=>({...d,on:true}))
 room[0].offline=true
 ok(roomTargets(room,'客厅','off').map(d=>d.kind).join()==='climate,media_player','关闭排除其他房间、窗帘、离线设备')
 ok(roomTargets(room,'餐厅','off').every(d=>d.kind!=='switch'),'排除插座')
 ok(roomTargets(fresh.devices,'书房','lights').map(d=>d.name).join()==='阅读灯','仅开启同房间灯光')
 const sensors=adapt({'sensor.r1':{state:'24.6',attributes:{device_class:'temperature',unit_of_measurement:'°C'}},'sensor.r2':{state:'51',attributes:{device_class:'humidity',unit_of_measurement:'%'}}},{'sensor.r1':'客厅','sensor.r2':'书房'})
 ok(sensors.indoor==='24.6°C'&&!sensors.humidity&&sensors.climate['书房'][1]==='51%','温湿度按房间匹配')
 ok(preferences('missing').theme===3,'无浏览器存储时使用预设')
 const v4=demo(),[l,ac,cover,media]=v4.devices
 ok(recommend(v4,7).name==='起床'&&recommend(v4,22).name==='睡眠','时段推荐')
 v4.members.forEach(p=>p.state='away')
 ok(recommend(v4,9).name==='回家','全员离家时优先显示回家')
 ok(daylight(v4,23)==='night'&&daylight({...v4,condition:'rainy'},8)==='rain','自动夜景及雨景')
 ok(quickValues(ac).join()==='22,25,27'&&quickValues(cover).join()==='0,50,100','分类快捷值')
 perform(v4,'timer',l.id,15)
 ok(l.deadline>Date.now()&&expire(v4,l.deadline-1)===0,'定时未到不执行')
 ok(expire(v4,l.deadline)===1&&!l.on&&!l.deadline,'定时到点执行且只执行一次')
 perform(v4,'timer',ac.id,30);perform(v4,'timer',ac.id,0)
 ok(expire(v4,Date.now()+3600001)===0&&ac.on,'取消定时')
 ok(roomTargets([{on:true,kind:'light',room:'未分配'}],'未分配','off').length===0,'禁止未分配批量操作')
 perform(v4,'color',l.id,'#54bcff');perform(v4,'mode',ac.id,'heat');perform(v4,'transport',media.id,'next')
 ok(l.color==='#54bcff'&&ac.mode==='heat'&&media.playing,'颜色、模式、播放')
 const linked=adapt({'light.a':{state:'on',attributes:{supported_color_modes:['hs','color_temp']}},'timer.test':{state:'idle'},'person.a':{state:'home'},'binary_sensor.w':{state:'on',attributes:{device_class:'window'}},'sensor.b':{state:'12',attributes:{device_class:'battery',unit_of_measurement:'%'}}},{},{'light.a':'timer.test'})
 ok(linked.members[0].state==='home'&&warnings(linked,0).length===2,'真实成员和门窗低电量映射')
 ok(command('timer',linked.devices[0],30)[2].duration===1800&&command('timer',linked.devices[0],0)[1]==='cancel','已绑定定时器')
 ok(blocked('timer',data.devices[0],15)&&blocked('timer',linked.devices[0],-1)&&expire(linked,Infinity)===0,'未授权定时和离线补发拦截')
 ok(command('color',linked.devices[0],'#ff6384')[2].rgb_color.join()==='255,99,132'&&blocked('color',linked.devices[0],'bad'),'调色指令边界')
 const ui={p:0,theme:3,room:'全部',favs:v4.devices.map(d=>d.id)}
 const walk=node=>node?.tag?[node,...node.children.flatMap(walk)]:[]
 let go
 const nodes=walk(renderHome(h,ui,v4,{go:(...args)=>{go=args}}))
 ok(!nodes.some(n=>n.props['aria-pressed']==='true'),'推荐场景不冒充已执行场景')
 for(const p of [0,3]){
  const chosen=walk(renderHome(h,{...ui,p,activeScene:'s4'},v4,{})).filter(n=>n.props['aria-pressed']==='true')
  ok(chosen.length===1&&chosen[0].props['aria-label']==='起床','首页与智能页同步场景 '+p)
 }
 ok(nodes.find(n=>n.tag==='nav').children.length===5,'五项导航')
 nodes.find(n=>n.props['aria-label']==='灯光开启').props.onClick()
 ok(go[0]===1&&go[1].kind==='light'&&go[1].only,'从首页进入已开灯光')
 for(const mode of [0,1,2,3])renderHome(h,{...ui,p:1,mode},v4,{})
 for(const smart of [0,1,2])renderHome(h,{...ui,p:3,smart},v4,{})
 ok(walk(renderHome(h,{...ui,sleeping:true},v4,{})).some(n=>n.props['aria-label']==='唤醒控制台'),'待机页面和唤醒按钮')
 const cam=adapt({'camera.a':{state:'idle',attributes:{}}}).devices[0]
 ok(!cam.toggle&&blocked('toggle',cam),'摄像头仅允许私网预览')
 const rooms=decodePlan(samplePlan)
 ok(rooms.length===4&&planArt(rooms,'L').startsWith('data:image/svg+xml,'),'内置示例平面图')
 ok(!decodePlan('<svg>')&&!decodePlan('Laa')&&!decodePlan(samplePlan+'-'+samplePlan),'拒绝错误和重复的房间')
 const mapState={...ui,mapMode:true,plan:rooms,zone:'L',art:planArt(rooms,'L'),bindings:{},pending:new Set()}
 const mapNodes=walk(renderHome(h,mapState,fresh,{}))
 ok(mapNodes.filter(n=>n.props['data-zone']).length===4,'房间点击范围独立')
 ok(mapNodes.filter(n=>n.props['data-device']).every(n=>fresh.devices.some(d=>d.room==='客厅'&&d.id===n.props['data-device'])),'设备按房间隔离')
 ok(roomTargets(fresh.devices,['客厅','餐厅'],'dark').every(d=>d.kind==='light'&&d.on),'关灯排除非灯设备')
 ok(roomTargets([{room:'未分配',kind:'light',on:true}],['未分配'],'dark').length===0,'禁止组合区域操作未分配设备')
 const dashboard=adapt({
  'camera.idle':{state:'idle'},'camera.a':{state:'recording'},'vacuum.r':{state:'returning'},
  'vacuum.d':{state:'docked'},'switch.a':{state:'unavailable'},'light.a':{state:'off'},
  'media_player.a':{state:'standby'},'cover.a':{state:'open'},'climate.a':{state:'cool',attributes:{supported_features:128}}
 },{'climate.a':'客厅','cover.a':'客厅'})
 const cards=(u,m=dashboard)=>walk(renderHome(h,{...ui,p:2,...u},m,{})).filter(n=>n.props['data-device'])
 ok(cards({}).map(n=>n.props['data-device']).join()==='camera.a,vacuum.r,cover.a,climate.a','中枢仅展示开启、录像和运行中的设备')
 ok(cards({scope:'offline'}).length===1&&cards({scope:'all'}).length===9,'全部和不可用列表')
 ok(cards({hubRoom:'客厅'}).length===2,'房间范围')
 ok(cards({},{...dashboard,online:false}).length===0,'离线时不展示过期活动')
 ok(roomTargets(dashboard.devices,['客厅'],'climateOff').map(x=>x.id).join()==='climate.a','关闭空调不影响窗帘')
 ok(roomTargets([{kind:'climate',on:true,room:'客厅',toggle:false}],['客厅'],'climateOff').length===0,'跳过不支持关机的空调')
 const combo=adapt({
  'switch.screen':{state:'on'},'climate.main':{state:'unavailable'},
  'switch.other':{state:'off',attributes:{friendly_name:'空调'}},
  'switch.separate':{state:'off',attributes:{friendly_name:'空调'}}
 },{}, {},{'switch.screen':{id:'unit',name:'空调'},'climate.main':{id:'unit',name:'空调'}})
 const group=deviceCards(combo.devices)
 ok(group.cards.length===3&&group.cards[0].name==='空调'&&group.cards[0].features.length===2,'相同硬件聚合，同名无编号不合并')
 ok(group.cards[0].lost===1&&!group.cards[0].offline&&cards({},combo).length===1,'部分不可用时保留其余功能和单个活动卡片')
 ok(group.favorites(['switch.screen','climate.main']).join()==='climate.main','原有多项收藏合并')
 ok(group.cards[0].features[1]===combo.devices[0]&&group.cards[0].toggle===false,'保留原始功能，整卡不直接操作设备')
 ok(nodes.filter(n=>n.props['data-device']==='climate.demo_1').length===1&&!nodes.some(n=>n.props['data-device']==='switch.ac_display'),'首页仅显示一张空调卡')
 const appliance='示例电暖器1S'
 const parts=['电暖器','指示灯','提示音 提示音','辅热 开关','童锁 物理控制锁'].map((name,n)=>({
  id:n?'switch.f'+n:'climate.heater',name:appliance+' '+name,kind:n?'switch':'climate',room:'未分配',
  deviceId:'heater',deviceName:appliance,on:false,icon:'plug'
 }))
 const unit=deviceCards(parts).cards[0]
 ok([...featureLabels(unit).values()].join()==='电暖器,指示灯,提示音,辅热,童锁','功能名去掉设备前缀、重复词和冗余后缀')
 const panel=walk(renderHome(h,{...ui,id:'switch.f2'},{...v4,devices:parts},{})).find(x=>x.props.role==='dialog')
 const content=n=>n?.tag?n.children.map(content).join(''):typeof n==='string'?n:''
 ok(content(panel).split(appliance).length===2&&!content(panel).includes('未分配'),'面板只在顶部显示一次设备名')
 ok(walk(panel).find(x=>x.tag==='h2').children[0]==='提示音','选中后的标题与功能按钮一致')
 ok(parts[2].name===appliance+' 提示音 提示音','保留原始实体名')
 const renamed=featureLabels({name:'卧室暖气',features:[{...parts[0],name:appliance,originalDeviceName:appliance}]})
 ok(renamed.get('climate.heater')==='温控','设备别名与原名匹配并回退到功能类型')
 const twins=featureLabels({name:'灯组',features:[{id:'switch.a',name:'灯组 左灯'},{id:'switch.b',name:'灯组 左灯'}]})
 ok([...twins.values()].join()==='左灯 1,左灯 2','同名功能保持可区分')
 const readonly=cards({},{...fresh,readOnly:true})
 ok(readonly.length>0&&readonly.every(n=>walk(n).filter(c=>c.props.className==='hub-toggle').every(b=>b.props.disabled)),'只读模式禁用快捷开关')
 const overviewNodes=(p,props={})=>walk(renderHome(h,{...ui,p,...props},fresh,{}))
 ok(!overviewNodes(0).some(n=>n.props.className?.includes('hub-overview')),'卡片首页移除概览')
 ok(!overviewNodes(0,{...mapState,zone:null}).some(n=>n.props.className?.includes('hub-overview')),'户型首页移除概览')
 const readings=overviewNodes(2,{scope:'offline'}).filter(n=>n.props['data-reading'])
 ok(readings.length===fresh.devices.filter(d=>d.on&&!d.offline).length&&readings.length>0,'概览不受下方筛选影响')
 ok(readings.every(n=>n.tag==='button'&&n.props['aria-label']&&n.children.some(c=>c.tag==='i')),'概览读数可操作且有设备图标')
 return results
}
console.log(check(demo,perform,adapt,command,renderHome,controller))