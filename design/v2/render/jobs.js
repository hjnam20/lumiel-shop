
const BF={cam:[0,-10.6,110],tgt:[0,-10.6,0],fov:14.76}, LY={mode:1,w:1500,h:1800,spp:56,q:.92}, MS=['gold','white','rose'];
window.jobs=()=>{ const Q=[]; const hand=(id,crop)=>MS.forEach(m=>Q.push(['handWorn',{...LY,spp:80,list:[id],metal:m,cropf:crop,name:'l_'+id+'_'+m}]));
 hand('solitaire',[.32,.59,.21,.15]); hand('twist',[.32,.59,.21,.15]); hand('bangle',[.18,.01,.42,.26]); hand('beads',[.18,.01,.42,.26]);
 for(const n of ['twist','pearl','drop','bangle','beads','hoop','pendant']) Q.push([n,{spp:110,name:'p_'+n,q:.95}]);
 Q.push(['bustWorn',{...LY,...BF,list:['pearl'],metal:'white',cropf:[.14,.03,.72,.50],name:'l_pearl'}]);
 MS.forEach(m=>Q.push(['bustWorn',{...LY,...BF,list:['hoop'],metal:m,cropf:[.12,.78,.76,.18],split:true,name:'l_hoop_'+m}]));
 ['white','rose'].forEach(m=>Q.push(['bustWorn',{...LY,...BF,list:['drop'],metal:m,cropf:[.12,.78,.76,.18],split:true,name:'l_drop_'+m}]));
 ['white','rose'].forEach(m=>Q.push(['bustWorn',{...LY,...BF,list:['pendant'],metal:m,cropf:[.14,.03,.72,.50],name:'l_pendant_'+m}]));
 Q.push(['hero',{t:[-7,-11.5,0],f:17,shift:[-.66,0],spp:90,name:'hero',q:.94}],['hero',{az:-64,t:[-1.5,-9.2,0],f:15.5,w:1100,h:1100,spp:80,list:['pearl','hoop'],metal:'white',sk:'#b4bfc8',bg:'#b4bfc8',name:'profile',q:.94}]);
 for(const t of ['medium','deep']) Q.push(['bustBase',{...BF,w:1000,h:1200,spp:60,dn:5,tone:t,name:'bust_'+t,q:.94}]);
 for(const t of ['medium','deep']) Q.push(['handBase',{w:1000,h:1200,spp:60,dn:5,tone:t,name:'hand_'+t,q:.94}]);
 return Q; };
window.report=()=>({status,compileMs:window.compileMs|0,n:log.length,bad:log.filter(l=>typeof l==='string')});
