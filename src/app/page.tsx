import Link from "next/link";
const agents = [
  { code: "01", name: "Core Agent", role: "จัดการและประสานงาน Agents", state: "เตรียมระบบ" },
  { code: "02", name: "Research Agent", role: "ค้นคว้าและตรวจสอบข้อมูล", state: "เตรียมระบบ" },
  { code: "03", name: "Data Agent", role: "เชื่อมต่อข้อมูลที่ได้รับอนุญาต", state: "Read-only" },
  { code: "04", name: "Video Agent", role: "เตรียมวิดีโอและ Preview", state: "Preview first" },
];

export default function HomePage() {
  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Zectaysmile AI home">
          <span className="brand-mark">Z</span>
          <span>ZECTAYSMILE <b>AI</b></span>
        </Link>
        <a className="environment" href="/environment">AI ENVIRONMENT ↗</a>
      </header>

      <section className="hero">
        <p className="eyebrow">CREATE. CONNECT. AUTOMATE.</p>
        <h1>ยินดีต้อนรับสู่<br /><span>Zectaysmile AI</span></h1>
        <p className="intro">พื้นที่เริ่มต้นสำหรับสร้าง จัดการ และทดสอบ AI Agents ของคุณ</p>
        <div className="hero-tags">
          <span>iPhone & iPad</span><span>Android</span><span>Desktop</span>
        </div>
        <a className="environment-link" href="/environment">สำรวจ Intelligent Environment <span aria-hidden="true">↗</span></a>
      </section>

      <section className="section-heading">
        <div><p className="eyebrow">AGENT CENTER</p><h2>ศูนย์ควบคุม Agents</h2></div>
        <span className="muted">4 บทบาทหลัก</span>
      </section>

      <section className="agent-grid" aria-label="AI Agent roles">
        {agents.map((agent) => (
          <article className="agent-card" key={agent.code}>
            <span className="agent-code">AGENT / {agent.code}</span>
            <h3>{agent.name}</h3>
            <p>{agent.role}</p>
            <span className="status">{agent.state}</span>
          </article>
        ))}
      </section>

      <section className="approval">
        <div className="approval-icon" aria-hidden="true">✓</div>
        <div><h2>Approval Gate เปิดเป็นค่าเริ่มต้น</h2><p>การเผยแพร่ การใช้บริการที่มีค่าใช้จ่าย และธุรกรรมสำคัญ ต้องได้รับอนุมัติก่อนเสมอ</p></div>
      </section>

      <footer>© {new Date().getFullYear()} Zectaysmile AI <span>Foundation preview · ยังไม่เชื่อมต่อบริการภายนอก</span></footer>
    </main>
  );
}
