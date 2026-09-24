import type { LucideIcon } from 'lucide-react';

type StatCardProps = {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: string;
};

export function StatCard({ label, value, icon: Icon, color = 'forest' }: StatCardProps) {
  const colors: Record<string, string> = {
    forest: 'bg-forest-700 text-gold-300',
    gold: 'bg-gold-500 text-forest-950',
    red: 'bg-red-500 text-white',
    green: 'bg-green-600 text-white',
    blue: 'bg-blue-600 text-white',
    charcoal: 'bg-charcoal-800 text-white',
    amber: 'bg-amber-500 text-white',
  };
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold text-charcoal-900">{value}</p>
      <p className="mt-1 text-sm text-charcoal-500">{label}</p>
    </div>
  );
}

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-charcoal-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-charcoal-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-beige-200">
      <p className="text-charcoal-400">{message}</p>
    </div>
  );
}

export function Badge({ children, color = 'gray' }: { children: React.ReactNode; color?: string }) {
  const colors: Record<string, string> = {
    gray: 'bg-charcoal-100 text-charcoal-600',
    green: 'bg-green-100 text-green-700',
    gold: 'bg-gold-100 text-gold-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-700',
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[color] ?? colors.gray}`}>
      {children}
    </span>
  );
}
