import {getCurrentPortalContext} from "@/lib/customer-portal/get-current-portal-context";
import {createClient} from "@/lib/supabase/server";
import View, {type ViewName, type Item} from "./View";
import {signOutCustomer} from "./actions";

async function load(customerId:string):Promise<Item[]> {
  if(!customerId) throw Error("Kund saknas");
  const db=await createClient();
  const projects=await db.from("projects").select("id,title").eq("customer_id",customerId);
  if(projects.error || !projects.data) throw Error("Projekt saknas");
  const names=new Map<string,string>(projects.data.map(p=>[p.id,p.title]));
  if(!names.size) return [];
  const ids=[...names.keys()];
  const [m,d]=await Promise.all([
    db.from("project_milestones").select("id,project_id,title,due_date")
      .in("project_id",ids).eq("customer_visible",true).order("due_date"),
    db.from("project_design_proposals").select("id,project_id,title,version_label,external_url,published_at")
      .in("project_id",ids).eq("customer_visible",true).eq("status","published")
      .lte("published_at",new Date().toISOString()).order("published_at",{ascending:false})
  ]);
  if(m.error || d.error) throw Error("Kunde inte läsa delade poster");
  const results:Item[]=[];
  for(const a of m.data??[]){
    if(names.has(a.project_id))results.push({id:a.id,kind:"projects",project:names.get(a.project_id)!,title:a.title,date:a.due_date});
  }
  for(const a of d.data??[]){
    if(names.has(a.project_id))results.push({id:a.id,kind:"design",project:names.get(a.project_id)!,title:a.title,date:a.published_at,version:a.version_label,url:a.external_url});
  }
  return results;
}
export default async function Portal({view}:{view:ViewName}){
  const c=await getCurrentPortalContext();
  const items=await load(c.customerId).catch(()=>null);
  return <View view={view} name={c.contactName} company={c.customerName} items={items} logout={signOutCustomer}/>;
}
