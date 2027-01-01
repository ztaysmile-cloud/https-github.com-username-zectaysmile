import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "../../../auth";
import { getCreatorPrincipal } from "@/auth/session";

export default async function CreatorPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const principal = await getCreatorPrincipal();

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">Z</span><span>ZECTAYSMILE <b>AI</b></span></Link>
        <span className="environment">CREATOR ACCESS</span>
      </header>
      <section className="hero">
        <p className="eyebrow">CREATOR WORKSPACE</p>
        <h1>{principal ? "ยินดีต้อนรับ Creator" : "ยืนยันสิทธิ์ Creator"}</h1>
        <p className="intro">{session.user.email ?? "Google account"} · {principal ? "Owner access verified" : "Google login สำเร็จ แต่ยังไม่ได้รับสิทธิ์ Owner"}</p>
      </section>
      {principal ? (
        <section className="approval"><div className="approval-icon" aria-hidden="true">✓</div><div><h2>Creator Owner</h2><p>Creator ID: {principal.creatorId} · สิทธิ์สำคัญยังต้องผ่าน Approval Gate แยกทุกครั้ง</p></div></section>
      ) : (
        <section className="approval"><div className="approval-icon" aria-hidden="true">!</div><div><h2>ยังไม่เปิดสิทธิ์ Owner</h2><p>ต้องกำหนด Google subject ของเจ้าของและยืนยันว่าเปิดใช้ MFA/2-Step Verification แล้วในบัญชี Google ก่อน</p></div></section>
      )}
      <form action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}>
        <button className="google-button secondary-button" type="submit">ออกจากระบบ</button>
      </form>
    </main>
  );
}
