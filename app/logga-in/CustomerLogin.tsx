"use client";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Eye, EyeOff, LockKeyhole, Mail, CircleHelp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import s from "./CustomerLogin.module.css";

export default function CustomerLogin() {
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
      const result = await supabase.from("customer_portal_memberships")
        .select("id, status").eq("auth_user_id",data.user.id).eq("status","active")
        .limit(1).maybeSingle();
      if (result.error || !result.data) {
        await supabase.auth.signOut();
        notify(result.error ? "Vi kunde inte kontrollera din behörighet. Försök igen." : "Kontot saknar aktiv tillgång till kundportalen. Kontakta oss för hjälp.");
        return;
      }
      window.location.assign("/portal");
    } catch {
      notify("Kunde inte ansluta till kundportalen. Försök igen om en stund.");
    } finally { busy(false); }
  }
  return <main className={s.page}>
    <header>
      <a className={s.logo} href="https://www.xellensagency.com"><svg aria-hidden="true" viewBox="0 0 100 74"><path d="M0 74h31l29-35H29zM40 35h30L99 0H69z"/></svg>Xellens Agency</a>
      <a href="https://www.xellensagency.com">Till hemsidan <ArrowUpRight size={17}/></a>
    </header>
    <div className={s.center}>
      <div className={s.card}>
        <small>KUNDPORTAL</small>
        <h1>Välkommen<br/>tillbaka<b>.</b></h1>
        <p>Logga in för att följa dina projekt, granska designförslag och se dina fakturor.</p>
        <form onSubmit={submit} method="post">
          <label htmlFor="email">E-postadress</label>
          <div className={s.field}><Mail size={19}/><input required type="email" name="email" id="email" autoComplete="username" placeholder="namn@foretag.se"/></div>
          <label htmlFor="password">Lösenord</label>
          <div className={s.field}><LockKeyhole size={19}/><input required type={visible?"text":"password"} name="password" id="password" autoComplete="current-password" placeholder="Ditt lösenord"/>
            <button type="button" aria-label={visible?"Dölj lösenord":"Visa lösenord"} onClick={()=>show(!visible)}>{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button>
          </div>
          <button type="button" className={s.link} aria-expanded={help} aria-controls="help" onClick={()=>toggle(!help)}>Glömt lösenordet?</button>
          <div hidden={!help} id="help" className={s.help}>Mejla oss från adressen du använder i portalen. Skicka aldrig ditt lösenord. <a href="mailto:info@xellensagency.se?subject=Hj%C3%A4lp%20med%20kundportalen">Be om hjälp ↗</a></div>
          {message && <div role="alert">{message}</div>}
          <button type="submit" className={s.submit} disabled={loading}>{loading?"Loggar in…":"Logga in"}<ArrowRight size={20}/></button>
        </form>
        <a className={s.support} href="mailto:info@xellensagency.se?subject=Kundportal"><CircleHelp size={17}/>Behöver du hjälp? <b>Kontakta oss</b></a>
      </div>
    </div>
    <footer><span>BEYOND DIGITAL. BUILT FOR TOMORROW.</span><span>© Xellens Agency</span></footer>
  </main>;
}
