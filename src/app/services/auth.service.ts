import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Sesion, UsuarioFormValue } from '../models/usuario.model';

const CLAVE_TOKEN = 'instituto_token';
const CLAVE_SESION = 'sesion_actual';

interface RespuestaToken {
  accessToken: string;
}

interface UsuarioApi {
  id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'usuario' | 'invitado';
}

export interface ResultadoAuth {
  exito: boolean;
  mensaje: string;
}

/**
 * Servicio de autenticación contra la API simulada (json-server-auth).
 * - login/registrar hacen peticiones HTTP reales a POST /login y POST /register.
 * - La API responde con un JWT (accessToken) firmado por el servidor.
 * - El token se guarda en localStorage y el authInterceptor lo agrega
 *   automáticamente como header "Authorization: Bearer <token>" en
 *   cada request posterior hacia la API.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  usuarioActual = signal<Sesion | null>(this.leerSesion());

  private get url(): string {
    return environment.apiUrl;
  }

  private leerSesion(): Sesion | null {
    const datos = localStorage.getItem(CLAVE_SESION);
    return datos ? JSON.parse(datos) : null;
  }

  private guardarSesion(sesion: Sesion, token: string | null): void {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    if (token) {
      localStorage.setItem(CLAVE_TOKEN, token);
    }
    this.usuarioActual.set(sesion);
  }

  /** Decodifica el payload del JWT (sub, email) sin verificar la firma; solo lectura en el cliente. */
  private decodificarPayload(token: string): { sub: string; email: string } {
    const payloadBase64 = token.split('.')[1];
    const json = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  }

  // clave: el rol SIEMPRE se fuerza a 'usuario' aquí, nunca se recibe del formulario
  //
  // NOTA: antes esto hacía primero un GET /users?email=... para chequear
  // duplicados. Ese GET está protegido por routes.json y requiere sesión
  // iniciada, así que un usuario ANÓNIMO (el caso normal de "quiero crear
  // mi cuenta") recibía 401 en ese chequeo y el registro fallaba con
  // "No se pudo crear la cuenta", sin importar que el correo estuviera
  // libre. Por eso solo "funcionaba" cuando ya había una sesión activa
  // (ej. admin logueado) mandando el token en segundo plano.
  //
  // La solución: no hacer ese chequeo previo. POST /register de
  // json-server-auth ya valida por su cuenta si el correo está repetido
  // y devuelve un error si es así — dejamos que sea la única fuente de
  // verdad.
  registrar(valores: UsuarioFormValue): Observable<ResultadoAuth> {
    return this.http
      .post<RespuestaToken>(`${this.url}/register`, {
        nombre: valores.nombre,
        email: valores.email,
        password: valores.password,
        rol: 'usuario',
      })
      .pipe(
        map(() => ({ exito: true, mensaje: 'Cuenta creada. Ahora puedes iniciar sesión.' } as ResultadoAuth)),
        catchError((error) => {
          // json-server-auth responde 400 cuando el correo ya está
          // registrado o los datos no cumplen su validación mínima.
          const mensaje =
            error?.status === 400
              ? 'Ese correo ya está registrado. Intenta iniciar sesión en su lugar.'
              : 'No se pudo crear la cuenta. Intenta nuevamente.';
          return of<ResultadoAuth>({ exito: false, mensaje });
        })
      );
  }

  login(email: string, password: string): Observable<ResultadoAuth> {
    return this.http.post<RespuestaToken>(`${this.url}/login`, { email, password }).pipe(
      switchMap(({ accessToken }) => {
        // Guardamos el token primero para que el interceptor lo use en la siguiente petición.
        localStorage.setItem(CLAVE_TOKEN, accessToken);
        const { sub } = this.decodificarPayload(accessToken);

        return this.http.get<UsuarioApi>(`${this.url}/users/${sub}`).pipe(
          map((usuario) => {
            const sesion: Sesion = {
              id: usuario.id,
              nombre: usuario.nombre,
              email: usuario.email,
              rol: usuario.rol,
            };
            this.guardarSesion(sesion, accessToken);
            return { exito: true, mensaje: 'Bienvenido/a' } as ResultadoAuth;
          })
        );
      }),
      catchError(() => of<ResultadoAuth>({ exito: false, mensaje: 'Correo o contraseña incorrectos.' }))
    );
  }

  entrarComoInvitado(): void {
    const sesion: Sesion = { id: 'invitado', nombre: 'Invitado', email: '', rol: 'invitado' };
    localStorage.removeItem(CLAVE_TOKEN);
    this.guardarSesion(sesion, null);
  }

  logout(): void {
    localStorage.removeItem(CLAVE_SESION);
    localStorage.removeItem(CLAVE_TOKEN);
    this.usuarioActual.set(null);
  }

  estaAutenticado(): boolean {
    return this.usuarioActual() !== null;
  }

  puedeEscribir(): boolean {
    const rol = this.usuarioActual()?.rol;
    return rol === 'admin' || rol === 'usuario';
  }

  /** Solo el rol 'admin' puede administrar usuarios del sistema. */
  esAdmin(): boolean {
    return this.usuarioActual()?.rol === 'admin';
  }
}
