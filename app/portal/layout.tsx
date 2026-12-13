import {getCurrentPortalContext} from "@/lib/customer-portal/get-current-portal-context";
export const metadata = {title:{absolute:"Kundportal | Xellens Agency"},robots:{index:false,follow:false},icons:{icon:"/lansering/icon.svg"}};
export default async function PortalLayout({children}:{children:React.ReactNode}){
  await getCurrentPortalContext();
  return children;
}
