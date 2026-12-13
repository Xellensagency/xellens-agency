"use client";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Eye, EyeOff, LockKeyhole, Mail, CircleHelp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import s from "./AdminLogin.module.css";

export default function AdminLogin() {
  const [visible, show] = useState(false);
  const [loading, busy] = useState(false);
  const [message, notify] = useState("");
  const [help, toggle] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const values = new FormData(event.currentTarget);
    busy(true);
    notify("");
    try {
      const supabase = createClient();
      const {data, error} = await supabase.auth.signInWithPassword({
        email: String(values.get("email")).trim().toLowerCase(),
        password: String(values.get("password"))
      });
      if (error || !data.user) {
        notify("Det gick inte att logga in. Kontrollera e-postadress och lösenord.");
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from("profiles").select("role, is_active").eq("id", data.user.id).single();
      if (profileError || !profile?.is_active ||
          !["super_admin", "admin", "staff"].includes(profile.role)) {
        await supabase.auth.signOut();
        notify("Kontot har inte tillgång till adminportalen.");
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      notify("Kunde inte ansluta till adminportalen. Försök igen om en stund.");
    } finally { busy(false); }
  }
  return <main className={s.page}>
    <header>
      <a className={s.logo} href="https://www.xellensagency.com"><svg aria-hidden="true" viewBox="0 0 100 74"><path d="M0 74h31l29-35H29zM40 35h30L99 0H69z"/></svg>Xellens Agency</a>
      <a href="https://www.xellensagency.com">Till hemsidan <ArrowUpRight size={17}/></a>
    </header>
    <div className={s.center}>
      <div className={s.intro}><small>ADMINPORTAL</small><h2>Din arbetsdag<br/>börjar här<b>.</b></h2><p>Projekt, offerter och kundärenden på ett ställe.</p></div>
      <div className={s.card}>
        <small>XELLENS  /  ADMIN</small>
        <h1>Logga in<b>.</b></h1>
        <p>Använd ditt personalkonto för att öppna adminportalen.</p>
        <form onSubmit={submit} method="post">
          <label htmlFor="email">E-postadress</label>
          <div className={s.field}><Mail size={19}/><input required type="email" name="email" id="email" autoComplete="username" placeholder="namn@foretag.se"/></div>
          <label htmlFor="password">Lösenord</label>
          <div className={s.field}><LockKeyhole size={19}/><input required type={visible?"text":"password"} name="password" id="password" autoComplete="current-password" placeholder="Ditt lösenord"/>
            <button type="button" aria-label={visible?"Dölj lösenord":"Visa lösenord"} onClick={()=>show(!visible)}>{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button>
          </div>
          <button type="button" className={s.link} aria-expanded={help} aria-controls="help" onClick={()=>toggle(!help)}>Glömt lösenordet?</button>
          <div hidden={!help} id="help" className={s.help}>Mejla oss från adressen du använder i portalen. Skicka aldrig ditt lösenord. <a href="mailto:info@xellensagency.se?subject=Hj%C3%A4lp%20med%20adminportalen">Be om hjälp ↗</a></div>
          {message && <div role="alert">{message}</div>}
          <button type="submit" className={s.submit} disabled={loading}>{loading?"Loggar in…":"Logga in"}<ArrowRight size={20}/></button>
        </form>
        <a className={s.support} href="mailto:info@xellensagency.se?subject=Adminportal"><CircleHelp size={17}/>Behöver du hjälp? <b>Kontakta oss</b></a>
      </div>
    </div>
    <footer><span>ADMIN.XELLENSAGENCY.COM</span><span>© Xellens Agency</span></footer>
  </main>;
}
