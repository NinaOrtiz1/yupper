import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { ServiceCard } from '@/components/public/ServiceCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { HomePage } from '@/pages/public/Home';
import { formatCurrency, initials, statusLabel, statusTone } from '@/lib/format';
import { hasRole, roleHome } from '@/lib/roles';
import { publicServiceStatus } from '@/lib/serviceAvailability';
import { fallbackContent, fallbackServices } from '@/lib/fallbacks';
import type { ServiceFeature, User } from '@/lib/types';

const service = (slug: string, status: ServiceFeature['status']): ServiceFeature => ({
  id: slug,
  name: slug,
  slug,
  shortDescription: `Descripción de ${slug}.`,
  description: `Detalle de ${slug}.`,
  icon: null,
  status,
  sortOrder: 1,
  features: ['Información del servicio'],
});

const user = (role: User['role']): User => ({
  id: 'user-1',
  firstName: 'Ana',
  lastName: 'Pérez',
  email: 'ana@yupper.local',
  phone: null,
  avatarUrl: null,
  role,
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
});

function renderHomePage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  queryClient.setQueryData(['public', 'services'], { services: fallbackServices });
  queryClient.setQueryData(['public', 'content'], { content: fallbackContent });
  queryClient.setQueryData(['public', 'news', { pageSize: 3 }], {
    posts: [],
    meta: { page: 1, pageSize: 3, total: 0, pages: 0 },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Button', () => {
  it('ejecuta la acción al hacer clic', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Guardar</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('se deshabilita mientras carga', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Enviar
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Enviar' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('página principal', () => {
  it('presenta una sola marca y aclara que los mandados no están disponibles', () => {
    renderHomePage();

    expect(screen.getByRole('heading', { level: 1, name: /Tus pedidos y mandados, más fáciles con YUPPER/ })).toBeInTheDocument();
    expect(screen.getByText('No hay un proceso independiente para mandados ni una opción para iniciar ese tipo de encargo.')).toBeInTheDocument();
    expect(screen.queryByText(/YUPPER Delivery|YUPPER Food|YUPPER Market|YUPPER Rides/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comenzar' })).toHaveAttribute('href', '/crear-cuenta');
    expect(screen.getByRole('link', { name: 'Conocer cómo funciona' })).toHaveAttribute('href', '#como-funciona');
    expect(screen.getByRole('heading', { name: 'Misión' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Visión' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Descargar para Clientes/ })).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.yupper.user',
    );
    expect(screen.getByRole('link', { name: /Descargar para Socios/ })).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.yupper.partner',
    );
    expect(screen.getByText('com.yupper.user')).toBeInTheDocument();
    expect(screen.getByText('com.yupper.partner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar servicio' })).toHaveAttribute(
      'href',
      '/servicios/delivery',
    );
  });
});

describe('roles', () => {
  it('redirige cada rol a su panel', () => {
    expect(roleHome(user('CUSTOMER'))).toBe('/app');
    expect(roleHome(user('DRIVER'))).toBe('/app/conductor');
    expect(roleHome(user('MERCHANT'))).toBe('/app/negocio');
    expect(roleHome(user('EDITOR'))).toBe('/admin/contenido');
    expect(roleHome(user('ADMIN'))).toBe('/admin');
    expect(roleHome(null)).toBe('/iniciar-sesion');
  });

  it('valida permisos por rol', () => {
    expect(hasRole(user('ADMIN'), ['ADMIN'])).toBe(true);
    expect(hasRole(user('EDITOR'), ['ADMIN', 'EDITOR'])).toBe(true);
    expect(hasRole(user('CUSTOMER'), ['ADMIN'])).toBe(false);
    expect(hasRole(null, ['CUSTOMER'])).toBe(false);
  });
});

describe('disponibilidad de servicios', () => {
  it('mantiene Delivery activo y presenta los demás servicios activos como próximos', () => {
    expect(publicServiceStatus({ slug: 'delivery', status: 'COMING_SOON' })).toBe('ACTIVE');
    expect(publicServiceStatus({ slug: 'customer', status: 'ACTIVE' })).toBe('COMING_SOON');
    expect(publicServiceStatus({ slug: 'food', status: 'IN_DEVELOPMENT' })).toBe('IN_DEVELOPMENT');
    expect(publicServiceStatus({ slug: 'fleet', status: 'DISABLED' })).toBe('DISABLED');
  });

  it('no ofrece navegación en tarjetas de servicios próximos', () => {
    render(
      <MemoryRouter>
        <ServiceCard service={service('food', 'COMING_SOON')} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('No disponible todavía')).toBeInTheDocument();
  });

  it('mantiene navegable únicamente la tarjeta disponible', () => {
    render(
      <MemoryRouter>
        <ServiceCard service={service('delivery', 'ACTIVE')} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /explorar servicio/i })).toHaveAttribute(
      'href',
      '/servicios/delivery',
    );
  });
});

describe('tema', () => {
  it('cambia la raíz y guarda la preferencia del usuario', () => {
    localStorage.clear();

    function ThemeStatus() {
      const { theme } = useTheme();
      return <span>{theme}</span>;
    }

    render(
      <ThemeProvider>
        <ThemeStatus />
        <ThemeToggle />
      </ThemeProvider>,
    );

    const root = document.documentElement;
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem('yupper-theme')).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Activar modo oscuro' }));

    expect(root.classList.contains('dark')).toBe(true);
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem('yupper-theme')).toBe('dark');
  });
});

describe('formato', () => {
  it('formatea moneda, iniciales y estados', () => {
    expect(formatCurrency(12.5)).toContain('12,50');
    expect(formatCurrency(null)).toBe('—');
    expect(initials('Ana', 'Pérez')).toBe('AP');
    expect(initials()).toBe('Y');
    expect(statusLabel('IN_PROGRESS')).toBe('En curso');
    expect(statusLabel('UNKNOWN')).toBe('Estado desconocido');
    expect(statusTone('COMPLETED')).toBe('success');
    expect(statusTone('CANCELLED')).toBe('danger');
  });
});
