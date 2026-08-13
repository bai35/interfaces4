export type RolUsuario = 'admin' | 'usuario' | 'invitado';

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: RolUsuario;
  fechaRegistro: string;
}

export type UsuarioFormValue = {
  nombre: string;
  email: string;
  password: string;
};

export interface Sesion {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

/**
 * Forma en que se muestra un usuario en el panel de administración.
 * Deliberadamente NO incluye el password/hash: la API nunca debería
 * necesitar devolverlo al cliente para listar o editar.
 */
export interface UsuarioAdmin {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  fechaRegistro: string;
}

/** Lo único editable desde el panel de administración: nombre y rol.
 *  El email y el password se gestionan por otros flujos (registro). */
export type UsuarioEditValue = {
  nombre: string;
  rol: RolUsuario;
};