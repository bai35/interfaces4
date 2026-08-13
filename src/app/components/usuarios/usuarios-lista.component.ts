import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { AuthService } from '../../services/auth.service';
import { UsuarioAdmin } from '../../models/usuario.model';
import { TablaGenericaComponent, ColumnaTabla } from '../shared/tabla-generica/tabla-generica.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

const ETIQUETA_ROL: Record<UsuarioAdmin['rol'], string> = {
  admin: 'Administrador',
  usuario: 'Usuario',
  invitado: 'Invitado',
};

@Component({
  selector: 'app-usuarios-lista',
  standalone: true,
  imports: [CommonModule, TablaGenericaComponent, ConfirmDialogComponent],
  templateUrl: './usuarios-lista.component.html',
})
export class UsuariosListaComponent implements OnInit {
  usuarios: UsuarioAdmin[] = [];
  columnas: ColumnaTabla<UsuarioAdmin>[] = [];
  usuarioAEliminar: UsuarioAdmin | null = null;
  mostrarConfirmacion = false;
  mensajeError = '';

  constructor(
    private usuarioService: UsuarioService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.columnas = [
      { encabezado: 'Nombre', valor: (u) => u.nombre },
      { encabezado: 'Correo', valor: (u) => u.email },
      { encabezado: 'Rol', valor: (u) => ETIQUETA_ROL[u.rol] ?? u.rol },
      {
        encabezado: 'Fecha de registro',
        valor: (u) => (u.fechaRegistro ? new Date(u.fechaRegistro).toLocaleDateString('es-PE') : '—'),
      },
    ];

    this.usuarioService.data$.subscribe((usuarios) => (this.usuarios = usuarios));
    this.usuarioService.cargar();
  }

  irANuevo(): void {
    // La creación de cuentas pasa siempre por el flujo de registro
    // (POST /register, disponible en la pantalla de login), no por
    // este panel — así el password queda hasheado correctamente en
    // el servidor en vez de manipularse desde el admin.
    this.router.navigate(['/login']);
  }

  onEditar(usuario: UsuarioAdmin): void {
    this.router.navigate(['/usuarios/editar', usuario.id]);
  }

  onPedirEliminar(usuario: UsuarioAdmin): void {
    this.mensajeError = '';

    if (usuario.id === this.auth.usuarioActual()?.id) {
      this.mensajeError = 'No puedes eliminar tu propia cuenta mientras tienes la sesión iniciada.';
      return;
    }

    this.usuarioAEliminar = usuario;
    this.mostrarConfirmacion = true;
  }

  onConfirmarEliminar(): void {
    if (this.usuarioAEliminar) {
      this.usuarioService.delete(this.usuarioAEliminar.id).subscribe({
        error: () => (this.mensajeError = 'No se pudo eliminar el usuario. Intenta nuevamente.'),
      });
    }
    this.cerrarConfirmacion();
  }

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.usuarioAEliminar = null;
  }

  totalAdmins(): number {
    return this.usuarios.filter((u) => u.rol === 'admin').length;
  }
}
