import { useState, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ── Paleta Valle Bisonni Digital ─────────────────────────────
const C = {
  lavender: "#9B9FD4",   // fondo lila
  pink:     "#E85DB4",   // rosa fucsia
  mint:     "#D6F5C3",   // verde menta (texto principal sobre colores)
  mintDark: "#A8E68A",   // mint más intenso para acentos
  white:    "#F8F8F8",
  dark:     "#1A1A2E",   // texto oscuro
  card:     "#FFFFFF",
  cardAlt:  "#F0EEF9",   // lavender muy claro para cards
  cardBorder: "#C8CAEB",
  muted:    "#7B7FAA",
  bg:       "#E8E9F5",   // fondo general lavender claro
};

const MONTHS = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const toNum  = v => parseFloat(v)||0;
const loc    = v => toNum(v).toLocaleString("es-AR");

const emptyActividad = ()=>({fecha:"",descripcion:""});
const emptyCampania  = ()=>({nombre:"",red:"Instagram",presupuesto:"",alcance:"",leads:"",conversiones:""});
const emptyPaso      = ()=>({descripcion:""});

const defaultData = {
  nombre:"", mes:new Date().getMonth(), anio:new Date().getFullYear(),
  ig:{ seguidores:"",
       visualizaciones:"", alcance:"", interaccion:"", clics_enlace:"", visitas:"",
       posts:"", reels:"", stories:"", posts_pago:"", reels_pago:"", stories_pago:"" },
  fb:{ seguidores:"",
       visualizaciones:"", alcance:"", interaccion:"", clics_enlace:"", visitas:"",
       posts:"", reels:"", stories:"", posts_pago:"", reels_pago:"", stories_pago:"" },
  actividades:[emptyActividad()],
  campanias:[emptyCampania()],
  destacadas:[],
  pasos:[emptyPaso()],
};

// ── UI helpers ────────────────────────────────────────────────

const inpStyle = (accentColor=C.lavender)=>({
  background: C.white,
  border: `2px solid ${C.cardBorder}`,
  borderRadius: 10,
  padding: "10px 14px",
  color: C.dark,
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  fontSize: 14,
  fontFamily: "'DM Sans', sans-serif",
  transition: "border-color 0.2s",
});

function Label({children}){
  return <label style={{color:C.muted,fontSize:11,letterSpacing:1,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>{children}</label>;
}

function Field({label,value,onChange,type="number",placeholder,accentColor=C.lavender}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      <Label>{label}</Label>
      <input type={type} value={value} onChange={e=>onChange(e.target.value)}
        placeholder={placeholder||(type==="number"?"0":"")}
        min={type==="number"?"0":undefined}
        style={{...inpStyle(accentColor), fontFamily: type==="number"?"'DM Mono',monospace":"'DM Sans',sans-serif"}}
        onFocus={e=>{e.target.style.borderColor=accentColor; e.target.style.boxShadow=`0 0 0 3px ${accentColor}22`;}}
        onBlur={e=>{e.target.style.borderColor=C.cardBorder; e.target.style.boxShadow="none";}}
      />
    </div>
  );
}

function SecTitle({children,color,light=false}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:10,margin:"24px 0 14px"}}>
      <div style={{width:5,height:24,background:color,borderRadius:4}}/>
      <span style={{color: light ? C.mint : C.dark, fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif",letterSpacing:.3}}>{children}</span>
    </div>
  );
}

function MetricCard({label,value,sub,color,icon,dark=false}){
  return(
    <div style={{
      background: dark ? color : C.white,
      border: `2px solid ${dark ? color : C.cardBorder}`,
      borderRadius:16,padding:"18px 20px",
      display:"flex",flexDirection:"column",gap:5,
      position:"relative",overflow:"hidden",
      boxShadow: "0 2px 12px rgba(155,159,212,0.15)",
    }}>
      <div style={{position:"absolute",top:-20,right:-20,width:80,height:80,background: dark ? "rgba(255,255,255,0.1)" : `${color}18`,borderRadius:"50%"}}/>
      <span style={{fontSize:20}}>{icon}</span>
      <span style={{color: dark ? "rgba(255,255,255,0.7)" : C.muted,fontSize:11,letterSpacing:.8,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>{label}</span>
      <span style={{color: dark ? C.mint : color,fontSize:24,fontWeight:800,fontFamily:"'Syne',sans-serif",lineHeight:1}}>{value}</span>
      {sub&&<span style={{color: dark ? "rgba(255,255,255,0.6)" : C.muted,fontSize:11,fontFamily:"'DM Mono',monospace"}}>{sub}</span>}
    </div>
  );
}

function Tag({children,color,bg}){
  return <span style={{display:"inline-block",background: bg||`${color}18`,color,fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:600,padding:"3px 12px",borderRadius:100,border:`1.5px solid ${color}44`}}>{children}</span>;
}

function AddBtn({onClick,color,children}){
  return(
    <button onClick={onClick}
      style={{background:"transparent",border:`2px dashed ${color}66`,borderRadius:10,padding:"9px 16px",color,cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:600,width:"100%",marginTop:8,transition:"all .2s"}}
      onMouseEnter={e=>{e.target.style.background=`${color}11`; e.target.style.borderColor=color;}}
      onMouseLeave={e=>{e.target.style.background="transparent"; e.target.style.borderColor=`${color}66`;}}
    >+ {children}</button>
  );
}

function RemoveBtn({onClick,disabled}){
  return(
    <button onClick={onClick} disabled={disabled}
      style={{background:"transparent",border:`2px solid ${disabled?"#DDD":"#FFB3B3"}`,borderRadius:10,padding:"9px 12px",color:disabled?"#CCC":"#FF6B6B",cursor:disabled?"not-allowed":"pointer",fontSize:14,height:42,flexShrink:0,transition:"all .2s"}}
      onMouseEnter={e=>{if(!disabled)e.target.style.background="#FFF0F0";}}
      onMouseLeave={e=>{e.target.style.background="transparent";}}
    >✕</button>
  );
}

function calcEng(likes,coments,seg){ const s=toNum(seg); if(!s)return"–"; return(((toNum(likes)+toNum(coments))/s)*100).toFixed(2)+"%"; }
function calcCrec(ini,fin){ const i=toNum(ini),f=toNum(fin); if(!i)return"–"; const d=f-i,p=((d/i)*100).toFixed(1); return`${d>=0?"+":""}${d.toLocaleString("es-AR")} (${p}%)`; }

// ── APP ───────────────────────────────────────────────────────

export default function App(){
  const [step,setStep]=useState("form");
  const [data,setData]=useState(defaultData);
  const fileRef=useRef();

  const set    = (k,v)=>setData(d=>({...d,[k]:v}));
  const setIG  = (f,v)=>setData(d=>({...d,ig:{...d.ig,[f]:v}}));
  const setFB  = (f,v)=>setData(d=>({...d,fb:{...d.fb,[f]:v}}));
  const setArr = (key,idx,field,val)=>setData(d=>{const a=[...d[key]];a[idx]={...a[idx],[field]:val};return{...d,[key]:a};});
  const addArr = (key,empty)=>setData(d=>({...d,[key]:[...d[key],empty()]}));
  const remArr = (key,idx)=>setData(d=>({...d,[key]:d[key].filter((_,i)=>i!==idx)}));

  const handleImages = e=>{
    [...e.target.files].forEach(f=>{
      const reader=new FileReader();
      reader.onload=ev=>setData(d=>({...d,destacadas:[...d.destacadas,{url:ev.target.result,caption:"",red:"Instagram"}]}));
      reader.readAsDataURL(f);
    });
    e.target.value="";
  };

  const reportRef = useRef();

  const handlePDF = () => {
    window.print();
  };

  const canGenerate = data.nombre && (data.ig.seguidores||data.fb.seguidores);
  const mesNombre   = MONTHS[data.mes];

  const fontCSS=`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
    *{box-sizing:border-box;}
    input[type=number]::-webkit-inner-spin-button{opacity:.3;}
    select option{background:#fff;color:#1A1A2E;}
    input[type=date]{color-scheme:light;}
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
    }
  `;

  // ── FORMULARIO ──────────────────────────────────────────────
  if(step==="form") return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.dark,fontFamily:"'DM Sans',sans-serif",padding:"40px 20px"}}>
      <style>{fontCSS}</style>
      <div style={{maxWidth:740,margin:"0 auto"}}>

        {/* Header */}
        <div style={{background:`linear-gradient(135deg, ${C.pink}, ${C.lavender})`,borderRadius:24,padding:"32px 36px",marginBottom:24,position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:-30,right:-30,width:160,height:160,background:"rgba(255,255,255,0.1)",borderRadius:"50%"}}/>
          <div style={{position:"absolute",bottom:-40,left:60,width:120,height:120,background:"rgba(214,245,195,0.15)",borderRadius:"50%"}}/>
          <p style={{margin:"0 0 6px",color:C.mint,fontSize:12,letterSpacing:2,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>VALLE BISONNI · ESTRATEGIA DIGITAL</p>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,margin:"0 0 4px",color:C.mint,lineHeight:1.1}}>Nuevo reporte</h1>
          <p style={{color:"rgba(214,245,195,0.7)",marginTop:6,fontSize:14,margin:0}}>Completá los campos y generamos el reporte visual para tu cliente</p>
        </div>

        {/* Cliente */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <SecTitle color={C.pink}>📋 Datos del cliente</SecTitle>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
            <div style={{gridColumn:"1/-1",display:"flex",flexDirection:"column",gap:5}}>
              <Label>Nombre del cliente</Label>
              <input type="text" value={data.nombre} onChange={e=>set("nombre",e.target.value)} placeholder="Ej: Marca XYZ"
                style={{...inpStyle(C.pink),fontSize:16,fontWeight:600}}
                onFocus={e=>{e.target.style.borderColor=C.pink;e.target.style.boxShadow=`0 0 0 3px ${C.pink}22`;}}
                onBlur={e=>{e.target.style.borderColor=C.cardBorder;e.target.style.boxShadow="none";}}/>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              <Label>Mes</Label>
              <select value={data.mes} onChange={e=>set("mes",parseInt(e.target.value))} style={{...inpStyle(),cursor:"pointer"}}>
                {MONTHS.map((m,i)=><option key={i} value={i}>{m}</option>)}
              </select>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:5,gridColumn:"2/-1"}}>
              <Label>Año</Label>
              <input type="number" value={data.anio} onChange={e=>set("anio",parseInt(e.target.value))}
                style={{...inpStyle(),fontFamily:"'DM Mono',monospace"}}
                onFocus={e=>{e.target.style.borderColor=C.lavender;e.target.style.boxShadow=`0 0 0 3px ${C.lavender}33`;}}
                onBlur={e=>{e.target.style.borderColor=C.cardBorder;e.target.style.boxShadow="none";}}/>
            </div>
          </div>
        </div>

        {/* IG métricas + contenido */}
        {[
          {net:"ig",label:"Instagram",color:"#E1306C",setter:setIG,icon:"📸"},
          {net:"fb",label:"Facebook", color:"#1877F2",setter:setFB,icon:"📘"},
        ].map(({net,label,color,setter,icon})=>(
          <div key={net} style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:`${color}15`,borderRadius:100,padding:"5px 14px",marginBottom:4,border:`1.5px solid ${color}33`}}>
              <span>{icon}</span>
              <span style={{color,fontSize:13,fontWeight:700,fontFamily:"'Syne',sans-serif"}}>{label}</span>
            </div>
            <SecTitle color={color}>Métricas</SecTitle>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Field label="Seguidores totales" value={data[net].seguidores}   onChange={v=>setter("seguidores",v)} accentColor={color}/>
              <Field label="Visualizaciones"    value={data[net].visualizaciones} onChange={v=>setter("visualizaciones",v)} accentColor={color}/>
              <Field label="Alcance"            value={data[net].alcance}      onChange={v=>setter("alcance",v)} accentColor={color}/>
              <Field label="Interacción con el contenido" value={data[net].interaccion} onChange={v=>setter("interaccion",v)} accentColor={color}/>
              <Field label="Clics en el enlace" value={data[net].clics_enlace} onChange={v=>setter("clics_enlace",v)} accentColor={color}/>
              <Field label="Visitas al perfil"  value={data[net].visitas}      onChange={v=>setter("visitas",v)} accentColor={color}/>
            </div>
            <SecTitle color={color}>Contenido publicado</SecTitle>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
              <Field label="Posts orgánicos"   value={data[net].posts}        onChange={v=>setter("posts",v)} accentColor={color}/>
              <Field label="Reels orgánicos"   value={data[net].reels}        onChange={v=>setter("reels",v)} accentColor={color}/>
              <Field label="Stories orgánicas" value={data[net].stories}      onChange={v=>setter("stories",v)} accentColor={color}/>
              <Field label="Posts pagos"       value={data[net].posts_pago}   onChange={v=>setter("posts_pago",v)} accentColor={color}/>
              <Field label="Reels pagos"       value={data[net].reels_pago}   onChange={v=>setter("reels_pago",v)} accentColor={color}/>
              <Field label="Stories pagas"     value={data[net].stories_pago} onChange={v=>setter("stories_pago",v)} accentColor={color}/>
            </div>
          </div>
        ))}

        {/* Campañas */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <SecTitle color={C.pink}>🚀 Campañas activas</SecTitle>
          <p style={{color:C.muted,fontSize:13,margin:"-8px 0 16px",lineHeight:1.5}}>Registrá las campañas pagas que corrieron este mes.</p>
          {data.campanias.map((camp,idx)=>(
            <div key={idx} style={{background:C.cardAlt,borderRadius:14,padding:16,marginBottom:10,border:`1.5px solid ${C.cardBorder}`}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 140px",gap:10,marginBottom:10}}>
                <Field label="Nombre de la campaña" value={camp.nombre} onChange={v=>setArr("campanias",idx,"nombre",v)} type="text" placeholder="Ej: Promo Mayo" accentColor={C.pink}/>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  <Label>Red</Label>
                  <select value={camp.red} onChange={e=>setArr("campanias",idx,"red",e.target.value)} style={{...inpStyle(C.pink),cursor:"pointer"}}>
                    <option>Instagram</option><option>Facebook</option><option>Ambas</option>
                  </select>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,alignItems:"end"}}>
                <Field label="Presupuesto $" value={camp.presupuesto}  onChange={v=>setArr("campanias",idx,"presupuesto",v)} accentColor={C.pink}/>
                <Field label="Alcance"       value={camp.alcance}      onChange={v=>setArr("campanias",idx,"alcance",v)} accentColor={C.pink}/>
                <Field label="Leads"         value={camp.leads}        onChange={v=>setArr("campanias",idx,"leads",v)} accentColor={C.pink}/>
                <Field label="Conversiones"  value={camp.conversiones} onChange={v=>setArr("campanias",idx,"conversiones",v)} accentColor={C.pink}/>
              </div>
              <div style={{textAlign:"right",marginTop:8}}>
                <button onClick={()=>remArr("campanias",idx)} disabled={data.campanias.length===1}
                  style={{background:"transparent",border:"none",color:data.campanias.length===1?C.muted:"#FF6B6B",cursor:data.campanias.length===1?"not-allowed":"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>✕ Eliminar campaña</button>
              </div>
            </div>
          ))}
          <AddBtn onClick={()=>addArr("campanias",emptyCampania)} color={C.pink}>Agregar campaña</AddBtn>
        </div>

        {/* Destacadas */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <SecTitle color={C.lavender}>⭐ Publicaciones destacadas</SecTitle>
          <p style={{color:C.muted,fontSize:13,margin:"-8px 0 16px",lineHeight:1.5}}>Pegá los enlaces de las publicaciones que mejor funcionaron este mes.</p>
          {data.destacadas.map((dest,idx)=>(
            <div key={idx} style={{display:"grid",gridTemplateColumns:"1fr 120px auto",gap:10,marginBottom:10,alignItems:"end"}}>
              <Field label={`Enlace ${idx+1}`} value={dest.url} onChange={v=>setArr("destacadas",idx,"url",v)}
                type="text" placeholder="https://www.instagram.com/p/..." accentColor={C.lavender}/>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                <Label>Red</Label>
                <select value={dest.red} onChange={e=>setArr("destacadas",idx,"red",e.target.value)}
                  style={{...inpStyle(C.lavender),cursor:"pointer",fontSize:13}}>
                  <option>Instagram</option><option>Facebook</option>
                </select>
              </div>
              <RemoveBtn onClick={()=>remArr("destacadas",idx)} disabled={data.destacadas.length===1}/>
            </div>
          ))}
          {data.destacadas.length>0&&(
            <div style={{marginBottom:10}}>
              {data.destacadas.map((dest,idx)=>(
                dest.url&&(
                  <div key={idx} style={{display:"flex",flexDirection:"column",gap:5,marginBottom:8}}>
                    <Label>Descripción (opcional)</Label>
                    <input type="text" value={dest.caption||""} onChange={e=>setArr("destacadas",idx,"caption",e.target.value)}
                      placeholder="Describí por qué destacó este contenido..."
                      style={{...inpStyle(C.lavender),fontSize:13}}
                      onFocus={e=>{e.target.style.borderColor=C.lavender;e.target.style.boxShadow=`0 0 0 3px ${C.lavender}22`;}}
                      onBlur={e=>{e.target.style.borderColor=C.cardBorder;e.target.style.boxShadow="none";}}/>
                  </div>
                )
              ))}
            </div>
          )}
          <AddBtn onClick={()=>setData(d=>({...d,destacadas:[...d.destacadas,{url:"",caption:"",red:"Instagram"}]}))} color={C.lavender}>Agregar publicación</AddBtn>
        </div>

        {/* Reuniones */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <SecTitle color={C.lavender}>🤝 Reuniones y asesoramiento</SecTitle>
          <p style={{color:C.muted,fontSize:13,margin:"-8px 0 16px",lineHeight:1.5}}>Todo lo trabajado con el cliente por fuera de las redes.</p>
          {data.actividades.map((act,idx)=>(
            <div key={idx} style={{display:"grid",gridTemplateColumns:"140px 1fr auto",gap:10,marginBottom:10,alignItems:"end"}}>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                <Label>Fecha</Label>
                <input type="date" value={act.fecha} onChange={e=>setArr("actividades",idx,"fecha",e.target.value)}
                  style={{...inpStyle(C.lavender),fontSize:12,fontFamily:"'DM Mono',monospace"}}
                  onFocus={e=>{e.target.style.borderColor=C.lavender;e.target.style.boxShadow=`0 0 0 3px ${C.lavender}22`;}}
                  onBlur={e=>{e.target.style.borderColor=C.cardBorder;e.target.style.boxShadow="none";}}/>
              </div>
              <Field label="Descripción" value={act.descripcion} onChange={v=>setArr("actividades",idx,"descripcion",v)} type="text" placeholder="Reunión, llamada, asesoramiento..." accentColor={C.lavender}/>
              <RemoveBtn onClick={()=>remArr("actividades",idx)} disabled={data.actividades.length===1}/>
            </div>
          ))}
          <AddBtn onClick={()=>addArr("actividades",emptyActividad)} color={C.lavender}>Agregar actividad</AddBtn>
        </div>

        {/* Próximos pasos */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:24,marginBottom:28,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <SecTitle color={C.pink}>📌 Próximos pasos y compromisos</SecTitle>
          <p style={{color:C.muted,fontSize:13,margin:"-8px 0 16px",lineHeight:1.5}}>Lo acordado para el mes siguiente. El cliente lo verá al cierre del reporte.</p>
          {data.pasos.map((p,idx)=>(
            <div key={idx} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:10,marginBottom:10,alignItems:"end"}}>
              <Field label={`Acción ${idx+1}`} value={p.descripcion} onChange={v=>setArr("pasos",idx,"descripcion",v)} type="text" placeholder="Ej: Lanzar campaña de invierno..." accentColor={C.pink}/>
              <RemoveBtn onClick={()=>remArr("pasos",idx)} disabled={data.pasos.length===1}/>
            </div>
          ))}
          <AddBtn onClick={()=>addArr("pasos",emptyPaso)} color={C.pink}>Agregar paso</AddBtn>
        </div>

        {/* Botón */}
        <button onClick={()=>canGenerate&&setStep("report")} disabled={!canGenerate}
          style={{width:"100%",padding:"18px 0",borderRadius:16,border:"none",
            background:canGenerate?`linear-gradient(135deg,${C.pink},${C.lavender})`:"#D5D5E8",
            color:canGenerate?C.mint:C.muted,fontSize:17,fontWeight:800,
            fontFamily:"'Syne',sans-serif",cursor:canGenerate?"pointer":"not-allowed",
            letterSpacing:.5,transition:"transform .15s,box-shadow .15s",
            boxShadow:canGenerate?"0 4px 20px rgba(232,93,180,0.35)":"none"}}
          onMouseEnter={e=>{if(canGenerate){e.target.style.transform="translateY(-2px)";e.target.style.boxShadow="0 8px 32px rgba(232,93,180,0.45)";}}}
          onMouseLeave={e=>{e.target.style.transform="";e.target.style.boxShadow=canGenerate?"0 4px 20px rgba(232,93,180,0.35)":"none";}}
        >{canGenerate?"✨ Generar reporte visual":"Completá al menos el nombre y seguidores"}</button>
      </div>
    </div>
  );

  // ── REPORTE ────────────────────────────────────────────────────────────

  const actsCargadas  = data.actividades.filter(a=>a.descripcion.trim());
  const campsCargadas = data.campanias.filter(c=>c.nombre.trim());
  const pasosCargados = data.pasos.filter(p=>p.descripcion.trim());

  const compData=[
    {name:"Seguidores",  IG:toNum(data.ig.seguidores),      FB:toNum(data.fb.seguidores)},
    {name:"Visualiz.",   IG:toNum(data.ig.visualizaciones), FB:toNum(data.fb.visualizaciones)},
    {name:"Alcance",     IG:toNum(data.ig.alcance),         FB:toNum(data.fb.alcance)},
    {name:"Interacción", IG:toNum(data.ig.interaccion),     FB:toNum(data.fb.interaccion)},
    {name:"Clics",       IG:toNum(data.ig.clics_enlace),    FB:toNum(data.fb.clics_enlace)},
  ];
  const contenidoData=[
    {name:"Posts", IG_org:toNum(data.ig.posts),  IG_pago:toNum(data.ig.posts_pago),  FB_org:toNum(data.fb.posts),  FB_pago:toNum(data.fb.posts_pago)},
    {name:"Reels", IG_org:toNum(data.ig.reels),  IG_pago:toNum(data.ig.reels_pago),  FB_org:toNum(data.fb.reels),  FB_pago:toNum(data.fb.reels_pago)},
    {name:"Stories",IG_org:toNum(data.ig.stories),IG_pago:toNum(data.ig.stories_pago),FB_org:toNum(data.fb.stories),FB_pago:toNum(data.fb.stories_pago)},
  ];
  const totalIG=toNum(data.ig.posts)+toNum(data.ig.reels)+toNum(data.ig.stories)+toNum(data.ig.posts_pago)+toNum(data.ig.reels_pago)+toNum(data.ig.stories_pago);
  const totalFB=toNum(data.fb.posts)+toNum(data.fb.reels)+toNum(data.fb.stories)+toNum(data.fb.posts_pago)+toNum(data.fb.reels_pago)+toNum(data.fb.stories_pago);

  const ttStyle={background:C.white,border:`1.5px solid ${C.cardBorder}`,borderRadius:10,fontFamily:"'DM Mono',monospace",color:C.dark};

  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.dark,fontFamily:"'DM Sans',sans-serif",padding:"40px 20px"}}>
      <style>{fontCSS}</style>
      {/* Botón PDF fijo arriba a la derecha */}
      <div className="no-print" style={{position:"fixed",top:18,right:18,zIndex:999}}>
        <button onClick={handlePDF}
          style={{display:"flex",alignItems:"center",gap:8,background:`linear-gradient(135deg,${C.pink},${C.lavender})`,border:"none",borderRadius:12,padding:"11px 20px",color:C.mint,cursor:"pointer",fontSize:13,fontWeight:700,fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 20px rgba(232,93,180,0.4)",transition:"all .2s"}}
          onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(232,93,180,0.5)";}}
          onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 4px 20px rgba(232,93,180,0.4)";}}
        >
          ⬇️ Descargar PDF
        </button>
      </div>
      <div ref={reportRef} style={{maxWidth:880,margin:"0 auto"}}>

        {/* Header del reporte */}
        <div style={{background:`linear-gradient(135deg,${C.pink} 0%,${C.lavender} 100%)`,borderRadius:24,padding:"34px 38px",marginBottom:22,position:"relative",overflow:"hidden",boxShadow:"0 8px 40px rgba(232,93,180,0.25)"}}>
          <div style={{position:"absolute",top:-50,right:-50,width:220,height:220,background:"rgba(255,255,255,0.08)",borderRadius:"50%"}}/>
          <div style={{position:"absolute",bottom:-60,left:40,width:180,height:180,background:"rgba(214,245,195,0.1)",borderRadius:"50%"}}/>
          <div style={{position:"absolute",top:20,right:20,opacity:.15}}>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:80,fontWeight:900,color:C.mint,lineHeight:1,userSelect:"none"}}>VB</div>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:14}}>
            <div>
              <p style={{margin:"0 0 8px",color:C.mint,fontSize:11,letterSpacing:2,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:600,opacity:.7}}>REPORTE MENSUAL · {mesNombre} {data.anio}</p>
              <h1 style={{margin:"0 0 16px",fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:900,color:C.mint,lineHeight:1}}>{data.nombre}</h1>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:3,height:16,background:"rgba(214,245,195,0.5)",borderRadius:4}}/>
                <p style={{margin:0,color:"rgba(214,245,195,0.6)",fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,letterSpacing:.5}}>Valle Bisonni · Estrategia Digital</p>
              </div>
            </div>
            <button onClick={()=>setStep("form")} className="no-print"
              style={{background:"rgba(255,255,255,0.15)",border:"1.5px solid rgba(255,255,255,0.3)",borderRadius:10,padding:"8px 18px",color:C.mint,cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:600,backdropFilter:"blur(4px)"}}>← Editar datos</button>
          </div>
        </div>

        {/* KPIs IG */}
        <SecTitle color="#E1306C">📸 Instagram — Resumen del mes</SecTitle>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginBottom:8}}>
          <MetricCard label="Seguidores"      value={loc(data.ig.seguidores)}      sub="total del mes"        color="#E1306C"    icon="👥"/>
          <MetricCard label="Visualizaciones" value={loc(data.ig.visualizaciones)} sub="vistas del contenido" color={C.pink}     icon="▶️"/>
          <MetricCard label="Alcance"         value={loc(data.ig.alcance)}         sub="personas alcanzadas"  color={C.lavender} icon="📡"/>
          <MetricCard label="Interacción"     value={loc(data.ig.interaccion)}     sub="con el contenido"     color="#E1306C"    icon="💬"/>
          <MetricCard label="Clics enlace"    value={loc(data.ig.clics_enlace)}    sub="clics en el enlace"   color={C.pink}     icon="🔗"/>
          <MetricCard label="Visitas perfil"  value={loc(data.ig.visitas)}         sub="visitas al perfil"    color={C.lavender} icon="👁️"/>
        </div>

        {/* KPIs FB */}
        <SecTitle color="#1877F2">📘 Facebook — Resumen del mes</SecTitle>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginBottom:22}}>
          <MetricCard label="Seguidores"      value={loc(data.fb.seguidores)}      sub="total del mes"        color="#1877F2"    icon="👥"/>
          <MetricCard label="Visualizaciones" value={loc(data.fb.visualizaciones)} sub="vistas del contenido" color="#1877F2"    icon="▶️"/>
          <MetricCard label="Alcance"         value={loc(data.fb.alcance)}         sub="personas alcanzadas"  color={C.lavender} icon="📡"/>
          <MetricCard label="Interacción"     value={loc(data.fb.interaccion)}     sub="con el contenido"     color="#1877F2"    icon="💬"/>
          <MetricCard label="Clics enlace"    value={loc(data.fb.clics_enlace)}    sub="clics en el enlace"   color="#1877F2"    icon="🔗"/>
          <MetricCard label="Visitas perfil"  value={loc(data.fb.visitas)}         sub="visitas al perfil"    color={C.lavender} icon="👁️"/>
        </div>

        {/* Comparativa */}
        <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:22,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
          <p style={{margin:"0 0 16px",fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:16,color:C.dark}}>📊 Comparativa Instagram vs Facebook</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={compData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder}/>
              <XAxis dataKey="name" tick={{fill:C.muted,fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}/>
              <YAxis tick={{fill:C.muted,fontSize:11,fontFamily:"'DM Mono',monospace"}}/>
              <Tooltip contentStyle={ttStyle} cursor={{fill:`${C.lavender}15`}}/>
              <Legend wrapperStyle={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600}}/>
              <Bar dataKey="IG" name="Instagram" fill="#E1306C" radius={[6,6,0,0]}/>
              <Bar dataKey="FB" name="Facebook"  fill="#1877F2" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Contenido publicado */}
        {(totalIG>0||totalFB>0)&&(
          <div style={{background:C.card,border:`2px solid ${C.cardBorder}`,borderRadius:20,padding:22,marginBottom:14,boxShadow:"0 2px 16px rgba(155,159,212,0.12)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
              <p style={{margin:0,fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:16,color:C.dark}}>📝 Contenido publicado este mes</p>
              <div style={{display:"flex",gap:8}}>
                <Tag color="#E1306C">IG: {totalIG} piezas</Tag>
                <Tag color="#1877F2">FB: {totalFB} piezas</Tag>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={contenidoData} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder}/>
                <XAxis dataKey="name" tick={{fill:C.muted,fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}/>
                <YAxis tick={{fill:C.muted,fontSize:11,fontFamily:"'DM Mono',monospace"}} allowDecimals={false}/>
                <Tooltip contentStyle={ttStyle} cursor={{fill:`${C.lavender}15`}}/>
                <Legend wrapperStyle={{fontFamily:"'DM Sans',sans-serif",fontSize:11,fontWeight:600}}/>
                <Bar dataKey="IG_org"  name="IG Orgánico" fill="#E1306C"  radius={[4,4,0,0]}/>
                <Bar dataKey="IG_pago" name="IG Pago"     fill="#FFB3CF"  radius={[4,4,0,0]}/>
                <Bar dataKey="FB_org"  name="FB Orgánico" fill="#1877F2"  radius={[4,4,0,0]}/>
                <Bar dataKey="FB_pago" name="FB Pago"     fill="#93C5FD"  radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Campañas */}
        {campsCargadas.length>0&&(
          <div style={{background:`linear-gradient(135deg,${C.pink}08,${C.lavender}15)`,border:`2px solid ${C.pink}44`,borderRadius:20,padding:22,marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16,flexWrap:"wrap"}}>
              <div style={{width:5,height:24,background:C.pink,borderRadius:4}}/>
              <span style={{color:C.dark,fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>🚀 Campañas activas</span>
              <Tag color={C.pink}>{campsCargadas.length} campaña{campsCargadas.length>1?"s":""}</Tag>
            </div>
            {campsCargadas.map((camp,idx)=>{
              const cpa=toNum(camp.conversiones)>0?(toNum(camp.presupuesto)/toNum(camp.conversiones)).toFixed(0):"–";
              return(
                <div key={idx} style={{background:C.white,borderRadius:14,padding:16,marginBottom:10,border:`1.5px solid ${C.cardBorder}`,boxShadow:"0 2px 8px rgba(155,159,212,0.1)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,flexWrap:"wrap"}}>
                    <span style={{fontWeight:800,fontFamily:"'Syne',sans-serif",fontSize:15,color:C.dark}}>{camp.nombre}</span>
                    <Tag color={camp.red==="Instagram"?"#E1306C":camp.red==="Facebook"?"#1877F2":C.lavender}>{camp.red}</Tag>
                    {camp.presupuesto&&<Tag color={C.pink} bg={`${C.pink}12`}>$ {loc(camp.presupuesto)}</Tag>}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))",gap:10}}>
                    {[
                      {label:"Alcance",      val:loc(camp.alcance),      color:C.lavender},
                      {label:"Leads",        val:loc(camp.leads),        color:C.pink},
                      {label:"Conversiones", val:loc(camp.conversiones), color:"#22C55E"},
                      {label:"Costo x conv", val:cpa!=="–"?`$ ${cpa}`:"–", color:C.lavender},
                    ].map(item=>(
                      <div key={item.label} style={{background:C.cardAlt,borderRadius:10,padding:"10px 14px",border:`1.5px solid ${C.cardBorder}`}}>
                        <p style={{margin:"0 0 3px",color:C.muted,fontSize:10,letterSpacing:.5,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>{item.label}</p>
                        <p style={{margin:0,color:item.color,fontSize:20,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>{item.val||"–"}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Destacadas */}
        {data.destacadas.filter(d=>d.url).length>0&&(
          <div style={{background:`linear-gradient(135deg,${C.lavender}10,${C.lavender}20)`,border:`2px solid ${C.lavender}66`,borderRadius:20,padding:22,marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{width:5,height:24,background:C.lavender,borderRadius:4}}/>
              <span style={{color:C.dark,fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>⭐ Publicaciones destacadas</span>
              <Tag color={C.lavender}>{data.destacadas.filter(d=>d.url).length} publicación{data.destacadas.filter(d=>d.url).length>1?"es":""}</Tag>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {data.destacadas.filter(d=>d.url).map((dest,idx)=>(
                <div key={idx} style={{background:C.white,borderRadius:12,padding:"14px 18px",border:`1.5px solid ${C.cardBorder}`,display:"flex",alignItems:"center",gap:14,boxShadow:"0 1px 6px rgba(155,159,212,0.1)"}}>
                  <div style={{width:36,height:36,borderRadius:"50%",background:`${dest.red==="Instagram"?"#E1306C":"#1877F2"}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <span style={{fontSize:18}}>{dest.red==="Instagram"?"📸":"📘"}</span>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:dest.caption?4:0}}>
                      <Tag color={dest.red==="Instagram"?"#E1306C":"#1877F2"}>{dest.red}</Tag>
                      <a href={dest.url} target="_blank" rel="noopener noreferrer"
                        style={{color:C.lavender,fontSize:12,fontFamily:"'DM Mono',monospace",textDecoration:"none",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1}}>
                        {dest.url}
                      </a>
                    </div>
                    {dest.caption&&<p style={{margin:0,color:C.dark,fontSize:13,lineHeight:1.5}}>{dest.caption}</p>}
                  </div>
                  <a href={dest.url} target="_blank" rel="noopener noreferrer"
                    style={{background:`linear-gradient(135deg,${C.pink},${C.lavender})`,color:C.mint,fontSize:12,fontWeight:700,fontFamily:"'DM Sans',sans-serif",padding:"7px 14px",borderRadius:8,textDecoration:"none",flexShrink:0}}>
                    Ver →
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reuniones */}
        {actsCargadas.length>0&&(
          <div style={{background:`linear-gradient(135deg,${C.lavender}10,${C.lavender}18)`,border:`2px solid ${C.lavender}55`,borderRadius:20,padding:22,marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16,flexWrap:"wrap"}}>
              <div style={{width:5,height:24,background:C.lavender,borderRadius:4}}/>
              <span style={{color:C.dark,fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>🤝 Reuniones y asesoramiento</span>
              <Tag color={C.lavender}>{actsCargadas.length} actividad{actsCargadas.length>1?"es":""}</Tag>
            </div>
            {actsCargadas.map((act,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"flex-start",gap:12,background:C.white,borderRadius:12,padding:"12px 16px",marginBottom:8,border:`1.5px solid ${C.cardBorder}`,boxShadow:"0 1px 6px rgba(155,159,212,0.1)"}}>
                <div style={{width:4,minHeight:34,background:C.lavender,borderRadius:4,flexShrink:0,marginTop:3}}/>
                <div>
                  {act.fecha&&<span style={{display:"inline-block",marginBottom:5}}><Tag color={C.lavender}>📅 {new Date(act.fecha+"T12:00:00").toLocaleDateString("es-AR",{day:"2-digit",month:"long"})}</Tag></span>}
                  <p style={{margin:0,color:C.dark,fontSize:14,lineHeight:1.5}}>{act.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Próximos pasos */}
        {pasosCargados.length>0&&(
          <div style={{background:`linear-gradient(135deg,${C.pink}08,${C.pink}15)`,border:`2px solid ${C.pink}44`,borderRadius:20,padding:22,marginBottom:28}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{width:5,height:24,background:C.pink,borderRadius:4}}/>
              <span style={{color:C.dark,fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>📌 Próximos pasos y compromisos</span>
            </div>
            {pasosCargados.map((p,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:12,background:C.white,borderRadius:12,padding:"12px 18px",marginBottom:8,border:`1.5px solid ${C.cardBorder}`,boxShadow:"0 1px 6px rgba(155,159,212,0.1)"}}>
                <div style={{width:28,height:28,borderRadius:"50%",background:C.pink,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:`0 2px 8px ${C.pink}44`}}>
                  <span style={{color:C.mint,fontSize:12,fontWeight:800,fontFamily:"'DM Mono',monospace"}}>{idx+1}</span>
                </div>
                <p style={{margin:0,color:C.dark,fontSize:14,lineHeight:1.5,fontWeight:500}}>{p.descripcion}</p>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{background:`linear-gradient(135deg,${C.pink},${C.lavender})`,borderRadius:16,padding:"20px 28px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
          <p style={{color:C.mint,fontSize:15,fontFamily:"'Syne',sans-serif",fontWeight:800,margin:0}}>{data.nombre}</p>
          <p style={{color:"rgba(214,245,195,0.65)",fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:600,margin:0,letterSpacing:.5}}>Valle Bisonni · Estrategia Digital · {mesNombre} {data.anio}</p>
        </div>

      </div>
    </div>
  );
}
