import Link from "next/link";

export function SiteHeader() {
  return <header className="site-header">
    <div className="brand-group">
      <Link href="/" className="site-wordmark" aria-label="paradisefest หน้าหลัก">paradisefest</Link>
    </div>
    <nav className="site-nav" aria-label="เมนูหลัก">
      <Link href="/#activities">เลือกของขวัญ</Link>
      <Link href="/create/deeptalk">ชวนคุยกัน</Link>
      <Link href="/#faq-title">คำถามที่พบบ่อย</Link>
    </nav>
  </header>;
}
