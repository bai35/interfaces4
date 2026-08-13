import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { UsuarioAdmin, UsuarioEditValue } from '../models/usuario.model';

/**
 * Servicio de administración de usuarios (recurso "users" de la API).
 *
 * A propósito NO expone un método "registrar": crear una cuenta nueva
 * ya tiene su propio flujo correcto en AuthService.registrar(), que
 * pasa por POST /register para que json-server-auth genere el hash
 * del password en el servidor. Este servicio solo cubre lo que le
 * corresponde a un panel de administración: listar, editar (nombre y
 * rol) y eliminar usuarios existentes.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioService extends ApiService<UsuarioAdmin> {
  protected readonly recurso = 'users';

  /** PATCH /users/:id — nunca se envía password ni email desde aquí. */
  actualizar(id: string, valores: UsuarioEditValue): Observable<UsuarioAdmin> {
    return this.update(id, valores);
  }
}
