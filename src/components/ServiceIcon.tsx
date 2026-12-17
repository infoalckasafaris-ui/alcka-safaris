import { Compass, Route, Car, Clock, ShieldCheck, Leaf, Plane, Building2, Briefcase, CalendarCheck, Bike } from 'lucide-react';

// Icon names an admin can pick for a service or a "Why Travel With Us"
// feature (see ICON_OPTIONS in AdminServices). A name outside this map
// renders no icon rather than breaking the page.
const iconMap = {
  Compass,
  Route,
  Car,
  Clock,
  ShieldCheck,
  Leaf,
  Plane,
  Building2,
  Briefcase,
  CalendarCheck,
  Bike,
} as const;

export default function ServiceIcon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  const Icon = (iconMap as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return Icon ? <Icon className={className} /> : null;
}
