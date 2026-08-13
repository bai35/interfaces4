import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-form.component.html',
})
export class LoginFormComponent {
  form: FormGroup;
  mensajeError = '';
  nombreBienvenida = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  get f() {
    return this.form.controls;
  }

  ingresar(): void {
    this.mensajeError = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe((resultado) => {
      if (!resultado.exito) {
        this.mensajeError = resultado.mensaje;
        return;
      }

      // Muestra "¡Bienvenido, Nombre!" un instante antes de entrar al sistema.
      this.nombreBienvenida = this.auth.usuarioActual()?.nombre ?? '';
      setTimeout(() => this.router.navigate(['/inicio']), 900);
    });
  }

  entrarComoInvitado(): void {
    this.auth.entrarComoInvitado();
    this.router.navigate(['/inicio']);
  }

  /** Permite que el componente padre (AuthPageComponent) precargue el correo tras un registro. */
  precargarEmail(email: string): void {
    this.form.patchValue({ email });
  }
}
