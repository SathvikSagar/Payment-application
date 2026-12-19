
interface StatCardProps {
  title: string;
  amount: string;
  description: string;
  icon: string;
}

export default function StatCard({
  title,
  amount,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <span className="text-xl">{icon}</span>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-slate-900">
        {amount}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}
