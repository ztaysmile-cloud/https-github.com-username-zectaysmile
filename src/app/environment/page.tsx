import Link from "next/link";
const modules = [
  { code: "CORE", name: "AI Core & Orchestration", state: "Foundation planned", detail: "งานประสาน Agents และจัดคิวงาน — ยังไม่เชื่อม runtime" },
  { code: "MEMORY", name: "Shared Knowledge", state: "Notion integration pending", detail: "กำหนดแหล่งความรู้และนโยบายการอ่าน/เขียน" },
  { code: "DATA", name: "API Gateway", state: "Read-only design", detail: "เชื่อม API แบบจำกัดสิทธิ์ พร้อม secret handling ฝั่ง server" },
  { code: "WEB3", name: "Web3 Monitor", state: "Read-only", detail: "ตรวจสอบข้อมูลเครือข่ายและสัญญา โดยไม่ลงนามธุรกรรม" },
  { code: "CREATIVE", name: "AI Creative Studio", state: "Preview first", detail: "เตรียมภาพและวิดีโอในโหมด Preview ก่อนเผยแพร่" },
  { code: "SECURITY", name: "Security & Approval", state: "Policy required", detail: "ทุกการกระทำสำคัญต้องมีการอนุมัติและบันทึกหลักฐาน" },
];

const controls = [
  ["Agent Orchestrator", "แยกงาน มอบหมาย และติดตามสถานะ Agent"],
  ["Shared Memory", "จัดการความรู้กลางและแหล่งอ้างอิง"],
  ["Role-based Access", "กำหนดสิทธิ์ Owner, Admin, Agent และ Viewer"],
  ["Approval Engine", "บังคับอนุมัติก่อนเผยแพร่ ใช้เงินจริง หรือทำธุรกรรม"],
  ["Monitoring & Audit", "บันทึกเหตุการณ์ ความผิดพลาด และการเปลี่ยนแปลง"],
  ["Cost & Usage", "ติดตามโควตา เครดิต และค่าใช้จ่ายโดยไม่เปิดซื้ออัตโนมัติ"],
];

export default function EnvironmentPage() {
  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">Z</span><span>ZECTAYSMILE <b>AI</b></span></Link>
        <a className="environment" href="/creator">CREATOR WORKSPACE ↗</a>
      </header>
      <section className="hero environment-hero">
        <p className="eyebrow">INTELLIGENT ENVIRONMENT / FOUNDATION</p>
        <h1>สภาพแวดล้อม<br /><span>อัจฉริยะของ Zectaysmile AI</span></h1>
        <p className="intro">ศูนย์ภาพรวมสำหรับวางระบบ AI Agents, ข้อมูล, Web3, งานสร้างสรรค์ และความปลอดภัยไว้ในสถาปัตยกรรมเดียว</p>
        <div className="hero-tags"><span>Read-only by default</span><span>Approval required</span><span>Mock-first testing</span></div>
      </section>

      <a className="environment-link" href="/control-center">เปิด Agent Operations Control Center <span aria-hidden="true">↗</span></a>\n\n      <section className="section-heading"><div><p className="eyebrow">ENVIRONMENT MODULES</p><h2>โมดูลหลัก 6 ส่วน</h2></div><span className="muted">Architecture overview</span></section>
      <section className="environment-grid">
        {modules.map((item) => <article className="environment-card" key={item.code}>
          <span className="agent-code">{item.code}</span><h3>{item.name}</h3><p>{item.detail}</p><span className="status">{item.state}</span>
        </article>)}
      </section>

      <section className="section-heading environment-subheading"><div><p className="eyebrow">PLATFORM SERVICES</p><h2>บริการสนับสนุน</h2></div></section>
      <section className="service-grid">
        {controls.map(([name, detail], index) => <article className="service-card" key={name}><span className="agent-code">SERVICE / 0{index + 1}</span><h3>{name}</h3><p>{detail}</p></article>)}
      </section>

      <section className="approval">
        <div className="approval-icon" aria-hidden="true">✓</div>
        <div><h2>Approval Gate เป็นข้อบังคับ</h2><p>ระบบนี้เป็นหน้า Architecture Preview เท่านั้น ยังไม่มีการเชื่อม API ภายนอก ไม่มีการเรียกเก็บเงิน ไม่มีธุรกรรม และไม่มีการเผยแพร่จริง</p></div>
      </section>
      <footer>© {new Date().getFullYear()} Zectaysmile AI <span>Environment foundation · Preview mode</span></footer>
    </main>
  );
}
