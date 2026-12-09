import Link from "next/link";

export function SiteHeader() {
  return <header className="site-header">
    <div className="brand-group">
      <Link href="/" className="site-wordmark" aria-label="paradisefest หน้าหลัก">paradisefest</Link>
    </div>
    <nav className="site-nav" aria-label="เมนูหลัก">
      <Link href="/#events">อีเวนต์</Link>
      <Link href="/#gifts">ของขวัญ</Link>
      <Link href="/#faq">คำถาม</Link>
    </nav>
  </header>;
}
