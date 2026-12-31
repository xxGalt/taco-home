import {demo,perform,renderHome,controller,ordered,roomTargets,preferences} from './src/ui.js'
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
 const data=adapt({'light.a':{state:'on',attributes:{brightness:102,supported_color_modes:['brightness']}},'sensor.w':{state:'1.25',attributes:{unit_of_measurement:'kW'}},'lock.d':{state:'locked'},'switch.a':{state:'unavailable'},'climate.a':{state:'cool',attributes:{temperature:25,supported_features:1}},'cover.a':{state:'open',attributes:{supported_features:7}},'automation.a':{state:'on'}},{'light.a':'书房'},'sensor.w')
 ok(data.devices.length===4&&!data.devices.some(d=>d.kind==='lock'),'门锁排除')
 ok(data.power===1250&&data.devices[0].room==='书房'&&data.devices[0].v===40,'电表、房间和亮度映射')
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
  const u={p:0,period:1,theme:0,room:'全部',favs:model.devices.map(d=>d.id)}
  for(let p=0;p<6;p++){
   u.p=p
   const view=renderHome(h,u,model,{})
   if(!JSON.stringify(view).includes('t-page'))throw Error('Page '+p)
  }
  for(const d of model.devices){u.id=d.id;if(!JSON.stringify(renderHome(h,u,model,{})).includes('t-panel'))throw Error('Panel')}
 }
 ok(true,'18 个页面状态及 14 个设备面板')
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
 ok(preferences('missing').theme===0,'无浏览器存储时使用预设')
 return results
}
console.log(check(demo,perform,adapt,command,renderHome,controller))