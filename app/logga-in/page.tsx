import AdminLogin from "../AdminLogin";
import { headers } from "next/headers";
import VorixLoginPage from "@/components/vorix/auth/VorixLoginPage";
import CustomerLogin from "./CustomerLogin";

async function customerHost() {
  const host = (await headers()).get("host")?.split(":")[0].toLowerCase();
  return host === "kund.xellensagency.com" || host === "localhost" || host === "127.0.0.1" ||
    (process.env.VERCEL_ENV === "preview" && host?.endsWith(".vercel.app"));
}

export async function generateMetadata() {
  return (await customerHost()) ? {
    title: { absolute: "Logga in | Xellens Agency" },
    description: "Logga in i Xellens Agencys kundportal.",
    robots: { index: false, follow: false },
    icons: { icon: "/lansering/icon.svg" }
  } : {};
}

export default async function LoginPage() {
  if ((await headers()).get("host")?.split(":")[0].toLowerCase() === "admin.xellensagency.com") return <AdminLogin />;
  return (await customerHost()) ? <CustomerLogin /> : <VorixLoginPage />;
}
