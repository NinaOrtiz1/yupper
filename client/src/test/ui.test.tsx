import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { formatCurrency, initials, statusLabel, statusTone } from '@/lib/format';
import { hasRole, roleHome } from '@/lib/roles';
import type { User } from '@/lib/types';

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
    expect(statusLabel('UNKNOWN')).toBe('UNKNOWN');
    expect(statusTone('COMPLETED')).toBe('success');
    expect(statusTone('CANCELLED')).toBe('danger');
  });
});
