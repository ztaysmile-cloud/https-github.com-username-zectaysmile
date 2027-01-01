"use client";

import Link from "next/link";

import { useMemo, useState } from "react";

type TaskStatus = "queued" | "in_progress" | "awaiting_approval" | "completed";
type Task = { id: string; title: string; agent: string; detail: string; status: TaskStatus };
type AuditEvent = { id: string; at: string; action: string; detail: string };

const initialTasks: Task[] = [
  { id: "ZS-001", title: "ตรวจสอบคำสั่งและกำหนดขอบเขต", agent: "Core Agent", detail: "แยกเป้าหมาย ข้อจำกัด และเกณฑ์สำเร็จ", status: "completed" },
  { id: "ZS-002", title: "ค้นคว้าและตรวจสอบหลักฐาน", agent: "Research Agent", detail: "เตรียมแหล่งข้อมูลและตรวจสอบความสอดคล้อง", status: "queued" },
  { id: "ZS-003", title: "ตรวจสอบข้อมูลแบบ Read-only", agent: "Data Agent", detail: "ใช้เฉพาะข้อมูลจำลอง ยังไม่เรียก API ภายนอก", status: "queued" },
  { id: "ZS-004", title: "เตรียม Preview สำหรับงานสร้างสรรค์", agent: "Video Agent", detail: "สร้างเฉพาะแผนและตัวอย่าง ไม่เผยแพร่", status: "awaiting_approval" },
];

const statusLabel: Record<TaskStatus, string> = {
  queued: "รอคิว",
  in_progress: "กำลังดำเนินการ",
  awaiting_approval: "รออนุมัติ",
  completed: "เสร็จสิ้น (จำลอง)",
};

export default function ControlCenterPage() {
  const [tasks, setTasks] = useState(initialTasks);
  const [events, setEvents] = useState<AuditEvent[]>([
    { id: "AUD-001", at: "เริ่มต้นระบบ", action: "SESSION_INITIALIZED", detail: "โหลดชุดข้อมูลจำลองในเบราว์เซอร์" },
  ]);
  const [runCount, setRunCount] = useState(0);

  const summary = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter((task) => task.status === "completed").length,
    waiting: tasks.filter((task) => task.status === "awaiting_approval").length,
  }), [tasks]);

  function addAudit(action: string, detail: string) {
    const entry = { id: `AUD-${String(events.length + 1).padStart(3, "0")}`, at: new Date().toLocaleString("th-TH"), action, detail };
    setEvents((current) => [entry, ...current]);
  }

  function simulateOrchestration() {
    const nextRun = runCount + 1;
    setRunCount(nextRun);
    setTasks((current) => current.map((task, index) => index === 1
      ? { ...task, status: "in_progress" }
      : index === 2
        ? { ...task, status: "queued" }
        : task));
    addAudit("ORCHESTRATION_SIMULATED", `สร้างแผนประสานงานจำลองรอบที่ ${nextRun}; ไม่มีการเรียก Agent runtime หรือ API จริง`);
  }

  function resetDemo() {
    setTasks(initialTasks);
    setRunCount(0);
    addAudit("DEMO_RESET", "คืนค่ารายการงานจำลองเริ่มต้น");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">Z</span><span>ZECTAYSMILE <b>AI</b></span></Link>
        <a className="environment" href="/environment">ENVIRONMENT ↗</a>
      </header>

      <section className="hero control-hero">
        <p className="eyebrow">AGENT OPERATIONS / MOCK MODE</p>
        <h1>ศูนย์ควบคุม<br /><span>Agent Operations</span></h1>
        <p className="intro">ทดลองดูการประสานงานระหว่าง 4 Agents การจัดคิวงาน และบันทึกเหตุการณ์ โดยข้อมูลทั้งหมดอยู่ในหน้านี้และจะหายเมื่อรีเฟรช</p>
        <div className="hero-tags"><span>Mock data only</span><span>No external API</span><span>Approval Gate enforced by policy</span></div>
      </section>

      <section className="ops-summary" aria-label="สรุปสถานะงาน">
        <article><span>งานทั้งหมด</span><strong>{summary.total}</strong></article>
        <article><span>เสร็จสิ้นในตัวอย่าง</span><strong>{summary.completed}</strong></article>
        <article><span>รอการอนุมัติ</span><strong>{summary.waiting}</strong></article>
      </section>

      <section className="section-heading">
        <div><p className="eyebrow">TASK MANAGER</p><h2>รายการงานและการส่งต่อ</h2></div>
        <span className="muted">Run #{runCount}</span>
      </section>
      <section className="task-list">
        {tasks.map((task) => <article className="task-card" key={task.id}>
          <div className="task-main"><span className="agent-code">{task.id} · {task.agent}</span><h3>{task.title}</h3><p>{task.detail}</p></div>
          <span className={`task-status task-${task.status}`}>{statusLabel[task.status]}</span>
        </article>)}
      </section>

      <div className="ops-actions">
        <button className="environment-link" type="button" onClick={simulateOrchestration}>ทดลองจำลองการประสานงาน ↗</button>
        <button className="environment-link reset-demo" type="button" onClick={resetDemo}>รีเซ็ตข้อมูลตัวอย่าง</button>
      </div>

      <section className="section-heading audit-heading">
        <div><p className="eyebrow">AUDIT LOG</p><h2>บันทึกเหตุการณ์</h2></div>
        <span className="muted">Session memory only</span>
      </section>
      <section className="audit-list">
        {events.map((event) => <article className="audit-entry" key={event.id}>
          <span className="agent-code">{event.id} · {event.at}</span>
          <h3>{event.action}</h3><p>{event.detail}</p>
        </article>)}
      </section>

      <section className="approval">
        <div className="approval-icon" aria-hidden="true">✓</div>
        <div><h2>ขอบเขตความปลอดภัย</h2><p>ปุ่มในหน้านี้เปลี่ยนเฉพาะ Mock Data ในหน่วยความจำของเบราว์เซอร์ ไม่ได้รัน Agent จริง ไม่เชื่อมต่อฐานข้อมูล/API ไม่ส่งข้อความ ไม่เผยแพร่ ไม่ใช้เครดิต และไม่ทำธุรกรรม การอนุมัติในระบบจริงยังต้องพัฒนาและบังคับใช้ฝั่ง Server ก่อนเปิดใช้งาน</p></div>
      </section>
      <footer>© {new Date().getFullYear()} Zectaysmile AI <span>Agent operations · Mock mode only</span></footer>
    </main>
  );
}
