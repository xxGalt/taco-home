function adapt(states,rooms={},timers={},hardware={}){
 const m={members:[],alerts:[],sun:'',condition:'',climate:Object.create(null),demo:false,online:true,devices:[],rules:[],scenes:[],logs:[],weather:null,indoor:null,humidity:null}
 const glyph={camera:'image',vacuum:'circle',light:'lamp-floor',climate:'snowflake',cover:'blinds',switch:'plug',fan:'fan',media_player:'speaker'}
 for(const [id,e] of Object.entries(states)){
  const kind=id.split('.')[0],s=e.state,b=e.attributes||{},name=b.friendly_name||id,room=rooms[id]||'未分配'
  const offline=['unavailable','unknown'].includes(s)
  if(kind==='person')m.members.push({name,state:offline?'unknown':s==='home'?'home':'away'})
  if(id==='sun.sun'&&!offline)m.sun=s
  if(kind==='weather'&&!offline&&!m.condition)m.condition=s
  if(kind==='sensor'&&b.device_class==='battery'&&b.unit_of_measurement==='%'&&!offline&&s!==''&&Number(s)<=20)m.alerts.push({name,info:'电量 '+s+'%'})
  if(kind==='binary_sensor'&&s==='on'){
   if(['window','door','garage_door','opening'].includes(b.device_class))m.alerts.push({name,info:'未关闭',open:true})
   if(['problem','battery','moisture','smoke','gas'].includes(b.device_class))m.alerts.push({name,info:'传感器提醒'})
  }
  if(kind==='sensor'&&!offline&&rooms[id]&&Number.isFinite(Number(s))&&['temperature','humidity'].includes(b.device_class)){
   const slot=b.device_class==='temperature'?0:1
   const values=m.climate[room]??=[]
   if((slot===0&&['°C','°F'].includes(b.unit_of_measurement))||(slot===1&&b.unit_of_measurement==='%'))values[slot]??=s+b.unit_of_measurement
   if(room==='客厅'){m.indoor=values[0];m.humidity=values[1]}
  }
  if(kind==='weather'&&!offline&&b.temperature!=null&&!m.weather)m.weather='室外 '+b.temperature+(b.temperature_unit||'°C')
  if(kind==='scene'){m.scenes.push({id,name,icon:'sparkles',offline:s==='unavailable'});continue}
  if(kind==='automation'){m.rules.push({id,name,on:s==='on',offline,last:b.last_triggered?new Date(b.last_triggered).toLocaleString('zh-CN'):'暂无记录'});continue}
  if(!Object.hasOwn(glyph,kind))continue
  const enabled=kind==='camera'?['streaming','recording'].includes(s):
   kind==='vacuum'?['cleaning','returning'].includes(s):!['closed','off','standby'].includes(s)
  const on=!offline&&enabled,bits=b.supported_features||0
  let v=0,min=0,max=100,range=false,step=1,unit='%',toggle=true
  if(kind==='light'){v=Math.round((b.brightness??0)*100/255);range=(b.supported_color_modes||[]).some(x=>!['onoff','unknown'].includes(x))}
  if(kind==='climate'){
   min=b.min_temp??16;max=b.max_temp??30;step=b.target_temp_step||1
   v=b.temperature??min;unit=b.temperature_unit||'';range=!!(bits&1)&&on&&b.temperature!=null
   toggle=!!(bits&(on?128:256))
  }
  if(kind==='cover'){
   v=b.current_position??(on?100:0);range=!!(bits&4);toggle=!!(bits&(on?2:1))
  }
  if(kind==='fan'){v=b.percentage??0;range=!!(bits&1);step=b.percentage_step||1}
  if(kind==='media_player'){v=Math.round((b.volume_level??0)*100);range=!!(bits&4)&&on&&b.volume_level!=null;toggle=!!(bits&(on?256:128))}
  const extra={state:s}
  if(hardware[id]?.id)Object.assign(extra,{deviceId:hardware[id].id,deviceName:hardware[id].name,originalDeviceName:hardware[id].original})
  if(kind==='light'){
   const colors=b.supported_color_modes||[]
   if(colors.includes('color_temp'))Object.assign(extra,{rangeK:[b.min_color_temp_kelvin||2000,b.max_color_temp_kelvin||6500],kelvin:b.color_temp_kelvin})
   extra.rgb=colors.some(c=>['hs','xy','rgb','rgbw','rgbww'].includes(c))
  }
  if(kind==='climate'){
   extra.mode=s;extra.modes=(b.hvac_modes||[]).filter(x=>x!=='off')
   if(bits&8){extra.speeds=b.fan_modes||[];extra.speed=b.fan_mode}
  }
  if(kind==='fan'&&(bits&2))extra.swing=!!b.oscillating
  if(kind==='cover')extra.stop=!!(bits&8)
  if(kind==='media_player'){
   extra.title=b.media_title||'';extra.playing=s==='playing'
   extra.transport=['prev','play','pause','next'].filter((x,n)=>bits&[16,16384,1,32][n])
  }
  if(kind==='camera'){toggle=false;extra.state=s}
  if(kind==='vacuum'){
   toggle=false;extra.state=s;extra.battery=b.battery_level
   extra.clean=['start','pause','return'].filter((x,n)=>bits&[8192,4,16][n])
  }
  const timerId=timers?.[id],timer=states[timerId]
  if(typeof timerId==='string'&&/^timer\.[a-z0-9_]+$/.test(timerId)&&['active','idle'].includes(timer?.state)){
   extra.timerId=timerId;extra.deadline=timer.state==='active'?Date.parse(timer.attributes?.finishes_at)||0:0
  }
  m.devices.push({id,name,room,kind,on,icon:glyph[kind],min,max,v,range:range&&max>min,step,unit,offline,toggle,...extra})
 }
 return m
}
function command(op,d,v){
 const domain=d.id.split('.')[0],data={entity_id:d.id}
 if(d.offline)throw Error('Unavailable')
 if(op==='scene'&&domain==='scene')return [domain,'turn_on',data]
 if(domain==='automation'&&op==='run')return [domain,'trigger',{...data,skip_condition:false}]
 if(domain==='automation'&&op==='rule')return [domain,d.on?'turn_off':'turn_on',data]
 if(domain==='vacuum'&&op==='clean'&&d.clean?.includes(v)&&['start','pause','return'].includes(v))return [domain,v==='return'?'return_to_base':v,data]
 if(!['light','fan','climate','cover','media_player','switch'].includes(domain))throw Error('Unsupported')
 if(op==='timer'&&d.timerId&&[0,15,30,60].includes(v)&&['light','climate','media_player','fan'].includes(domain))return ['timer',v?'start':'cancel',{entity_id:d.timerId,...(v?{duration:v*60}:{})}]
 if(domain==='light'&&op==='kelvin'&&d.rangeK&&Number.isFinite(v)&&v>=d.rangeK[0]&&v<=d.rangeK[1])return [domain,'turn_on',{...data,color_temp_kelvin:v}]
 if(domain==='light'&&op==='color'&&d.rgb&&/^#[a-f0-9]{6}$/i.test(v))return [domain,'turn_on',{...data,rgb_color:[1,3,5].map(i=>parseInt(v.slice(i,i+2),16))}]
 if(domain==='climate'&&op==='mode'&&d.modes?.includes(v))return [domain,'set_hvac_mode',{...data,hvac_mode:v}]
 if(domain==='climate'&&op==='speed'&&d.speeds?.includes(v))return [domain,'set_fan_mode',{...data,fan_mode:v}]
 if(domain==='fan'&&op==='swing'&&d.swing!=null&&typeof v==='boolean')return [domain,'oscillate',{...data,oscillating:v}]
 if(domain==='cover'&&op==='stop'&&d.stop)return [domain,'stop_cover',data]
 if(domain==='media_player'&&op==='transport'&&d.transport?.includes(v)&&['play','pause','prev','next'].includes(v))return [domain,'media_'+({play:'play',pause:'pause',prev:'previous_track',next:'next_track'})[v],data]
 if(op==='toggle'&&d.toggle!==false)return [domain,domain==='cover'?(d.on?'close_cover':'open_cover'):(d.on?'turn_off':'turn_on'),data]
 if(op!=='set'||!d.range||!Number.isFinite(v)||v<d.min||v>d.max)throw Error('Unsupported')
 const services={light:['turn_on','brightness_pct'],cover:['set_cover_position','position'],climate:['set_temperature','temperature'],fan:['set_percentage','percentage'],media_player:['volume_set','volume_level']}
 if(!services[domain])throw Error('Unsupported')
 const [action,field]=services[domain]
 return [domain,action,{...data,[field]:domain==='media_player'?v/100:v}]
}
export {adapt,command}