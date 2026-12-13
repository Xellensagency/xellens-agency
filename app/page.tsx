import { headers } from "next/headers";
import VorixLoginPage from "@/components/vorix/auth/VorixLoginPage";
import AdminLogin from "./AdminLogin";

async function adminHost() {
  const host = (await headers()).get("host")?.split(":")[0].toLowerCase();
  return host === "admin.xellensagency.com" || host === "localhost" ||
    host === "127.0.0.1" || (process.env.VERCEL_ENV === "preview" && host?.endsWith(".vercel.app"));
}
export async function generateMetadata() {
  return (await adminHost()) ? {
    title: {absolute:"Administratör | Xellens Agency"},
    description:"Logga in i Xellens Agencys adminportal.",
    robots:{index:false,follow:false},
    icons:{icon:"/lansering/icon.svg"}
  } : {};
}
export default async function Home() {
  return (await adminHost()) ? <AdminLogin/> : <VorixLoginPage/>;
}
