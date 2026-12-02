import {
  BadgeCheck,
  Bell,
  CalendarCheck,
  Car,
  ClipboardList,
  History,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Package,
  ScrollText,
  Send,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tags,
  UserRound,
  Users,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from './types';

export interface DashboardNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface DashboardNavGroup {
  label: string;
  items: DashboardNavItem[];
}

export const roleLabels: Record<Role, string> = {
  CUSTOMER: 'Cliente',
  DRIVER: 'Repartidor',
  MERCHANT: 'Comercio',
  EDITOR: 'Editor',
  ADMIN: 'Administrador',
};

const accountItems: DashboardNavItem[] = [
  { label: 'Mi cuenta', to: '/app/cuenta', icon: UserRound },
  { label: 'Notificaciones', to: '/app/notificaciones', icon: Bell },
];

export function dashboardNav(role: Role): DashboardNavGroup[] {
  if (role === 'ADMIN') {
    return [
      {
        label: 'Administración',
        items: [
          { label: 'Resumen', to: '/admin', icon: LayoutDashboard, end: true },
          { label: 'Usuarios', to: '/admin/usuarios', icon: Users },
          { label: 'Comercios', to: '/admin/comercios', icon: Store },
          { label: 'Solicitudes', to: '/admin/solicitudes', icon: ClipboardList },
        ],
      },
      {
        label: 'Contenido',
        items: [
          { label: 'Servicios y sitio', to: '/admin/contenido', icon: Settings2 },
          { label: 'Categorías', to: '/admin/categorias', icon: Tags },
          { label: 'Novedades', to: '/admin/novedades', icon: Newspaper },
          { label: 'Contactos', to: '/admin/contactos', icon: MessageSquare },
        ],
      },
      {
        label: 'Control',
        items: [
          { label: 'Registros', to: '/admin/registros', icon: ScrollText },
          { label: 'Notificar', to: '/admin/notificaciones', icon: Send },
        ],
      },
      {
        label: 'Cuenta',
        items: [{ label: 'Mi cuenta', to: '/app/cuenta', icon: UserRound }],
      },
    ];
  }

  if (role === 'EDITOR') {
    return [
      {
        label: 'Contenido',
        items: [
          { label: 'Servicios y sitio', to: '/admin/contenido', icon: Settings2 },
          { label: 'Categorías', to: '/admin/categorias', icon: Tags },
          { label: 'Novedades', to: '/admin/novedades', icon: Newspaper },
          { label: 'Contactos', to: '/admin/contactos', icon: MessageSquare },
        ],
      },
      { label: 'Cuenta', items: [{ label: 'Mi cuenta', to: '/app/cuenta', icon: UserRound }] },
    ];
  }

  if (role === 'MERCHANT') {
    return [
      {
        label: 'Mi comercio',
        items: [
          { label: 'Resumen', to: '/app/negocio', icon: LayoutDashboard, end: true },
          { label: 'Productos', to: '/app/negocio/productos', icon: Package },
          { label: 'Solicitudes', to: '/app/negocio/solicitudes', icon: ShoppingBag },
          { label: 'Perfil del comercio', to: '/app/negocio/perfil', icon: Store },
        ],
      },
      { label: 'Cuenta', items: accountItems },
    ];
  }

  if (role === 'DRIVER') {
    return [
      {
        label: 'Repartidor',
        items: [
          { label: 'Resumen', to: '/app/conductor', icon: LayoutDashboard, end: true },
          { label: 'Solicitudes', to: '/app/conductor/solicitudes', icon: Car },
          { label: 'Historial', to: '/app/conductor/historial', icon: History },
        ],
      },
      { label: 'Cuenta', items: accountItems },
    ];
  }

  return [
    {
      label: 'Cliente',
      items: [
        { label: 'Resumen', to: '/app', icon: LayoutDashboard, end: true },
        { label: 'Comercios', to: '/app/comercios', icon: Store },
        { label: 'Mis solicitudes', to: '/app/solicitudes', icon: CalendarCheck },
      ],
    },
    {
      label: 'Cuenta',
      items: [
        ...accountItems,
        { label: 'Mi actividad', to: '/app/actividad', icon: History },
      ],
    },
  ];
}

export const roleFeature: Record<Role, { icon: LucideIcon; label: string; hint: string }> = {
  CUSTOMER: { icon: WalletCards, label: 'Experiencia de cliente', hint: 'Solicita servicios y sigue su estado.' },
  DRIVER: { icon: Car, label: 'Panel de repartidor', hint: 'Gestiona solicitudes y actualiza su avance.' },
  MERCHANT: { icon: BadgeCheck, label: 'Panel de comercio', hint: 'Gestiona tu catálogo y pedidos.' },
  EDITOR: { icon: Settings2, label: 'Contenido YUPPER', hint: 'Administra servicios, categorías y novedades.' },
  ADMIN: { icon: ShieldCheck, label: 'Administración YUPPER', hint: 'Supervisa la operación de la plataforma.' },
};
