import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginFormComponent } from '../login-form/login-form.component';
import { RegistroFormComponent } from '../registro-form/registro-form.component';
import { ModalExitoComponent } from '../shared/modal-exito/modal-exito.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, LoginFormComponent, RegistroFormComponent, ModalExitoComponent],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent {
  @ViewChild(LoginFormComponent) loginForm!: LoginFormComponent;

  mostrarModalExito = false;
  mensajeModalExito = '';

  onRegistroExitoso(datos: { email: string; mensaje: string }): void {
    this.mensajeModalExito = datos.mensaje;
    this.mostrarModalExito = true;
    // Precarga el correo recién registrado en el formulario de login.
    this.loginForm?.precargarEmail(datos.email);
  }

  cerrarModalExito(): void {
    this.mostrarModalExito = false;
  }
}
