function adapt(states,rooms={},meter=''){
 const m={climate:Object.create(null),demo:false,online:true,devices:[],rules:[],scenes:[],series:[],logs:[],weather:null,power:null,indoor:null,humidity:null}
 const glyph={light:'lamp-floor',climate:'snowflake',cover:'blinds',switch:'plug',fan:'fan',media_player:'speaker'}
 for(const [id,e] of Object.entries(states)){
  const kind=id.split('.')[0],s=e.state,b=e.attributes||{},name=b.friendly_name||id,room=rooms[id]||'未分配'
  const offline=['unavailable','unknown'].includes(s)
  if(kind==='sensor'&&!offline&&rooms[id]&&Number.isFinite(Number(s))&&['temperature','humidity'].includes(b.device_class)){
   const slot=b.device_class==='temperature'?0:1
   const values=m.climate[room]??=[]
   if((slot===0&&['°C','°F'].includes(b.unit_of_measurement))||(slot===1&&b.unit_of_measurement==='%'))values[slot]??=s+b.unit_of_measurement
   if(room==='客厅'){m.indoor=values[0];m.humidity=values[1]}
  }
  if(kind==='weather'&&!offline&&b.temperature!=null&&!m.weather)m.weather='室外 '+b.temperature+(b.temperature_unit||'°C')
  if(kind==='sensor'&&id===meter&&!offline&&Number.isFinite(Number(s))&&['kW','W'].includes(b.unit_of_measurement))m.power=Math.round(Number(s)*(b.unit_of_measurement==='kW'?1000:1))
  if(kind==='scene'){m.scenes.push({id,name,icon:'sparkles',offline:s==='unavailable'});continue}
  if(kind==='automation'){m.rules.push({id,name,on:s==='on',offline,last:b.last_triggered?new Date(b.last_triggered).toLocaleString('zh-CN'):'暂无记录'});continue}
  if(!Object.hasOwn(glyph,kind))continue
  const on=!offline&&!['closed','off','standby'].includes(s),bits=b.supported_features||0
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
  m.devices.push({id,name,room,kind,on,icon:glyph[kind],min,max,v,range:range&&max>min,step,unit,offline,toggle})
 }
 return m
}
function command(op,d,v){
 const domain=d.id.split('.')[0],data={entity_id:d.id}
 if(d.offline)throw Error('Unavailable')
 if(op==='scene'&&domain==='scene')return [domain,'turn_on',data]
 if(domain==='automation'&&op==='run')return [domain,'trigger',{...data,skip_condition:false}]
 if(domain==='automation'&&op==='rule')return [domain,d.on?'turn_off':'turn_on',data]
 if(!['light','fan','climate','cover','media_player','switch'].includes(domain))throw Error('Unsupported')
 if(op==='toggle'&&d.toggle!==false)return [domain,domain==='cover'?(d.on?'close_cover':'open_cover'):(d.on?'turn_off':'turn_on'),data]
 if(op!=='set'||!d.range||!Number.isFinite(v)||v<d.min||v>d.max)throw Error('Unsupported')
 const services={light:['turn_on','brightness_pct'],cover:['set_cover_position','position'],climate:['set_temperature','temperature'],fan:['set_percentage','percentage'],media_player:['volume_set','volume_level']}
 if(!services[domain])throw Error('Unsupported')
 const [action,field]=services[domain]
 return [domain,action,{...data,[field]:domain==='media_player'?v/100:v}]
}
export {adapt,command}