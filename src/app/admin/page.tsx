import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const kpiPlaceholders = [
  "মোট প্রজেক্ট",
  "প্রকাশিত প্রজেক্ট",
  "মোট ভিউ",
  "মোট মন্তব্য",
  "অপেক্ষমাণ মন্তব্য",
  "অনুমোদিত রেটিং",
  "গড় রেটিং",
  "নতুন বার্তা",
];

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { email } = await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">
            ড্যাশবোর্ড সংক্ষিপ্তসার
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            লগইন অ্যাকাউন্ট: {email ?? "অ্যাডমিন"} • প্রকৃত পরিসংখ্যান ফেজ ৮-এ যুক্ত হবে।
          </p>
        </div>
        <Badge variant="success">অ্যাডমিন প্রমাণিত</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiPlaceholders.map((label) => (
          <Card key={label} className="p-5">
            <p className="text-xs font-medium text-ink-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">—</p>
          </Card>
        ))}
      </div>

      <Card className="border-dashed p-6 sm:p-8">
        <h3 className="text-base font-semibold text-ink">পরবর্তী ধাপ</h3>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          ফেজ ৩-এ ডাটাবেজ থেকে পাবলিক ওয়েবসাইট এবং হোমপেজ লোড করা হবে।
        </p>
      </Card>
    </div>
  );
}
