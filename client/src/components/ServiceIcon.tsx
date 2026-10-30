import {
  Building2,
  Car,
  CircleHelp,
  Cross,
  Layers,
  Lightbulb,
  Network,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  UserRound,
  Utensils,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  user: UserRound,
  car: Car,
  store: Store,
  utensils: Utensils,
  'shopping-basket': ShoppingBasket,
  cross: Cross,
  wrench: Wrench,
  sparkles: Sparkles,
  devices: Layers,
  shield: ShieldCheck,
  lightbulb: Lightbulb,
  network: Network,
  layers: Layers,
  zap: Zap,
  business: Building2,
  help: CircleHelp,
};

export function ServiceIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = icons[name ?? ''] ?? Sparkles;
  return <Icon className={className} aria-hidden />;
}
