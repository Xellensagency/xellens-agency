import {House, FolderKanban, Layers, LogOut, Mail, CalendarDays, ArrowUpRight, ArrowRight} from "lucide-react";
import s from "./View.module.css";
export type ViewName="home"|"projects"|"design";
export type Item={kind:"projects"|"design";id:string;title:string;project:string;date:string|null;version?:string|null;url?:string|null};
function date(value:Item["date"]){
  if(!value)return "Datum saknas";
  return new Intl.DateTimeFormat("sv-SE",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Stockholm"}).format(new Date(value));
}
function safe(value:Item["url"]){
  try{const u=new URL(value??"");return u.protocol==="https:"?u.href:undefined}catch{return undefined}
}
const support="mailto:info@xellensagency.se";
export default function View({view,name,company,items,logout}:{view:ViewName;name:string;company:string;items:Item[]|null;logout:()=>Promise<void>}){
 const home=view==="home";
 const plans=items?.filter(i=>i.kind==="projects")??[];
 const designs=items?.filter(i=>i.kind==="design")??[];
 const first=name.trim().split(" ")[0]||"";
 return <main className={s.portal}>
 <header><a className={s.logo} href="/portal"><svg viewBox="0 0 100 74" aria-hidden="true"><path d="M0 74h31l29-35H29zM40 35h30L99 0H69z"/></svg>Xellens Agency</a>
 <nav aria-label="Kundportal">
 <a aria-current={home?"page":undefined} href="/portal"><House/>Översikt</a>
 <a aria-current={view==="projects"?"page":undefined} href="/portal/projekt"><FolderKanban/>Projekt</a>
 <a aria-current={view==="design"?"page":undefined} href="/portal/design-feedback"><Layers/>Designförslag</a></nav>
 <form action={logout}><button><LogOut/>Logga ut</button></form></header>
 <div className={s.wrap}>
 <div className={s.hero}><small>KUNDPORTAL　/　{company}</small>
 <h1>{home?"Hej, "+first:view==="projects"?"Dina projekt":"Dina designförslag"}<b>.</b></h1>
 <p>{home?"Här hittar du tidsplaner och designförslag som vi har delat med dig.":view==="projects"?"Milstolparna visas i datumordning.":"Öppna ett förslag och mejla oss dina synpunkter."}</p>
 <a className={s.cta} href={support+"?subject=Kundportal"}><Mail/>Kontakta oss</a></div>
 {items===null?<div className={s.box} role="alert">Det gick inte att läsa projektinformationen. <a href="">Försök igen</a> eller kontakta oss.</div>:
 <div className={home?s.grid:s.single}>
 {view!=="projects"&&<div className={s.box}><h2><Layers/>Designförslag <b>{designs.length}</b></h2>
 {!designs.length&&<p>Inga publicerade förslag att visa just nu.</p>}
 {designs.slice(0,home?2:undefined).map(i=><article key={i.id}>
 <small>{i.project} {i.version&&" · "+i.version}</small><h3>{i.title}</h3>
 <p>Delat {date(i.date)}</p><div className={s.links}>
 {safe(i.url)?<a href={safe(i.url)} target="_blank" rel="noopener noreferrer">Öppna förslag <ArrowUpRight/></a>:<span>Förhandslänk saknas</span>}
 <a href={support+"?subject="+encodeURIComponent("Feedback – "+i.project+" – "+i.title+" "+(i.version||""))}>Mejla feedback <Mail/></a></div>
 </article>)}
 {home&&designs.length>0&&<a href="/portal/design-feedback">Alla designförslag <ArrowRight/></a>}</div>}
 {view!=="design"&&<div className={s.box}><h2><CalendarDays/>Tidsplan <b>{plans.length}</b></h2>
 {!plans.length&&<p>Inga delade milstolpar att visa just nu.</p>}
 {plans.slice(0,home?4:undefined).map(i=><article className={s.line} key={i.id}><div><small>{i.project}</small><h3>{i.title}</h3></div><time>{date(i.date)}</time></article>)}
 {home&&plans.length>0&&<a href="/portal/projekt">Hela tidsplanen <ArrowRight/></a>}</div>}
 </div>}
 <footer><span>{name} · {company}</span><a href={support}>Behöver du hjälp? <ArrowUpRight/></a></footer>
 </div></main>
}
