import { HttpInterceptorFn } from '@angular/common/http';

const CLAVE_TOKEN = 'instituto_token';

/**
 * Interceptor funcional (Angular 18+): antes de que cualquier request
 * salga hacia la API, si existe un JWT guardado, lo agrega como
 * cabecera "Authorization: Bearer <token>". Así el backend
 * (json-server-auth) puede identificar y autorizar al usuario.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(CLAVE_TOKEN);

  if (!token) {
    return next(req);
  }

  const reqConToken = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(reqConToken);
};
