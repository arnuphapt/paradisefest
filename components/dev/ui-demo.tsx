"use client";

import { useState, type FormEvent } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";

const DEMO_TABS: readonly TabItem[] = [
  {
    value: "overview",
    label: "ภาพรวม",
    content: (
      <p className="text-sm leading-relaxed text-muted">
        ทุกหน้าใน paradisefest เรียกใช้คอมโพเนนต์จาก components/ui/ ชุดเดียวกัน
        และสลับหน้าตาตาม data-theme อัตโนมัติ
      </p>
    ),
  },
  {
    value: "pixel",
    label: "ธีม Pixel",
    content: (
      <p className="text-sm leading-relaxed text-muted">
        เมื่อโหลดในเบราว์เซอร์ piixpal จะอัปเกรดเป็นเว็บคอมโพเนนต์แบบ WebGL
        และ DOM คลาสสิกพร้อมคงความเข้าถึงได้ของปุ่มและฟอร์ม
      </p>
    ),
  },
  {
    value: "fallback",
    label: "SSR Fallback",
    content: (
      <p className="text-sm leading-relaxed text-muted">
        ก่อน JS ทำงานหรือเมื่อไม่มี WebGL หน้าเว็บยังคงแสดงผลด้วย CSS variables
        ของธีมและใช้งานคีย์บอร์ดได้ครบถ้วน
      </p>
    ),
  },
];

export function UiDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = senderName.trim();
    if (!cleaned) return;
    setSubmittedName(cleaned);
    void toast({
      tone: "ok",
      title: "บันทึกชื่อผู้ส่งแล้ว",
      message: `พร้อมสร้างของขวัญจาก "${cleaned}"`,
    });
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            UI Components (Dev)
          </h1>
          <p className="mt-2 max-w-[65ch] text-base text-muted">
            หน้าทดสอบ Button, Card, Dialog, Toast, Tabs และ Input จาก
            components/ui/
          </p>
        </div>
        <ThemeSwitcher />
      </header>

      <section aria-labelledby="demo-buttons" className="space-y-4">
        <h2 id="demo-buttons" className="font-display text-xl font-bold">
          Button
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="primary"
            onClick={() =>
              void toast({
                tone: "info",
                title: "Primary Button",
                message: "กดปุ่มหลักสำเร็จ",
              })
            }
          >
            ปุ่มหลัก (Primary)
          </Button>
          <Button
            variant="secondary"
            pal="bitbug"
            onClick={() =>
              void toast({
                tone: "ok",
                title: "Piixpal Button",
                message: "พร้อมเจ้าแมลง bitbug บนปุ่ม",
              })
            }
          >
            ปุ่มรอง + Pal
          </Button>
          <Button variant="ghost" size="sm">
            ปุ่ม Ghost (เล็ก)
          </Button>
          <Button variant="primary" size="lg" disabled>
            ปิดการใช้งาน (Disabled)
          </Button>
        </div>
      </section>

      <section aria-labelledby="demo-cards" className="space-y-4">
        <h2 id="demo-cards" className="font-display text-xl font-bold">
          Card
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card>
            <h3 className="font-display text-lg font-bold text-foreground">
              การ์ดพื้นฐาน
            </h3>
            <p className="mt-2 text-sm text-muted">
              แสดงเนื้อหาทั่วไปด้วยกรอบและสีจากธีมปัจจุบัน
            </p>
          </Card>
          <Card interactive>
            <h3 className="font-display text-lg font-bold text-foreground">
              การ์ดแบบ Interactive
            </h3>
            <p className="mt-2 text-sm text-muted">
              รองรับการโฟกัสและเอฟเฟกต์เมื่อเลื่อนเมาส์ผ่าน
            </p>
          </Card>
        </div>
      </section>

      <section aria-labelledby="demo-form" className="space-y-4">
        <h2 id="demo-form" className="font-display text-xl font-bold">
          Input
        </h2>
        <form onSubmit={handleSubmit} className="max-w-md space-y-4">
          <Input
            label="ชื่อผู้ส่งของขวัญ"
            name="sender"
            placeholder="พิมพ์ชื่อของคุณ..."
            required
            value={senderName}
            onChange={setSenderName}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary">
              ส่งฟอร์ม
            </Button>
            {submittedName ? (
              <span className="text-sm text-muted">
                ค่าที่ส่งล่าสุด:{" "}
                <strong className="text-foreground">{submittedName}</strong>
              </span>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-labelledby="demo-tabs" className="space-y-4">
        <h2 id="demo-tabs" className="font-display text-xl font-bold">
          Tabs
        </h2>
        <Tabs
          items={DEMO_TABS}
          value={activeTab}
          onValueChange={setActiveTab}
        />
      </section>

      <section aria-labelledby="demo-overlays" className="space-y-4">
        <h2 id="demo-overlays" className="font-display text-xl font-bold">
          Dialog &amp; Toast
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            เปิด Dialog
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              void toast({
                tone: "warn",
                title: "แจ้งเตือนทดสอบ",
                message: "Piixpal Toast พร้อมแถบฟิวส์จับเวลา",
              })
            }
          >
            ยิง Toast (Warn)
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              void toast({
                tone: "error",
                title: "ตัวอย่าง Error",
                message: "ไม่สามารถเชื่อมต่อได้ ลองใหม่อีกครั้ง",
              })
            }
          >
            ยิง Toast (Error)
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="ตัวอย่างหน้าต่าง Dialog"
          description="กดปุ่ม Esc คลิกพื้นที่ด้านนอก หรือกดปุ่มปิดเพื่อปิดหน้าต่างนี้"
        >
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDialogOpen(false);
                void toast({
                  tone: "ok",
                  title: "ยืนยันเรียบร้อย",
                  message: "ปิด Dialog และแจ้งเตือนผ่าน Toast แล้ว",
                });
              }}
            >
              ยืนยัน
            </Button>
          </div>
        </Dialog>
      </section>
    </div>
  );
}
