import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registro-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registro-form.component.html',
})
export class RegistroFormComponent {
  form: FormGroup;
  mensajeError = '';

  /** Avisa al componente padre (AuthPageComponent) que el registro fue exitoso,
   *  para que muestre el modal emergente. Envía el correo y el mensaje. */
  @Output() registroExitoso = new EventEmitter<{ email: string; mensaje: string }>();

  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  get f() {
    return this.form.controls;
  }

  registrar(): void {
    this.mensajeError = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.value.email;
    this.auth.registrar(this.form.value).subscribe((resultado) => {
      if (!resultado.exito) {
        this.mensajeError = resultado.mensaje;
        return;
      }

      this.form.reset();
      this.registroExitoso.emit({ email, mensaje: resultado.mensaje });
    });
  }
}
