import Link from "next/link";
import { signIn } from "../../../auth";

export default function LoginPage() {
  return (
    <main className="shell">
      <section className="login-panel">
        <p className="eyebrow">CREATOR AUTHENTICATION</p>
        <h1>เข้าสู่ระบบ<br /><span>Zectaysmile AI</span></h1>
        <p className="intro">ใช้บัญชี Google ที่ได้รับอนุญาตเพื่อเข้าสู่พื้นที่ Creator ระบบจะยังไม่ให้สิทธิ์ Owner จนกว่าจะผูกบัญชีและยืนยันมาตรการ MFA เรียบร้อย</p>
        <form action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/creator" });
        }}>
          <button className="google-button" type="submit"><span aria-hidden="true">G</span> ดำเนินการต่อด้วย Google</button>
        </form>
        <p className="login-note">ระบบไม่ขอรหัสผ่าน Google ของคุณ และจะไม่เปิดสิทธิ์เจ้าของจากการเข้าสู่ระบบเพียงอย่างเดียว</p>
        <Link className="back-link" href="/">กลับหน้าหลัก</Link>
      </section>
    </main>
  );
}
