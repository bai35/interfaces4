import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard de AUTORIZACIÓN (no solo autenticación): además de estar logueado,
 * el usuario debe tener rol 'admin'. Se usa para proteger toda la sección
 * de "Usuarios", ya que administrar cuentas y roles de otras personas es
 * una operación sensible que no debe quedar disponible para cualquier
 * usuario autenticado.
 *
 * Si un usuario sin permisos intenta entrar por URL directa, se le
 * redirige al dashboard en vez de mostrarle una pantalla en blanco o un
 * error 403 sin contexto.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.esAdmin() ? true : router.parseUrl('/inicio');
};
