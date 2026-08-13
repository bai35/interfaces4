import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { AuthService } from '../../services/auth.service';
import { UsuarioAdmin } from '../../models/usuario.model';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuario-form.component.html',
})
export class UsuarioFormComponent implements OnInit {
  form!: FormGroup;
  idEnEdicion!: string;
  usuario: UsuarioAdmin | null = null;
  mensajeError = '';
  esUsuarioActual = false;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      rol: ['usuario', Validators.required],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/usuarios']);
      return;
    }
    this.idEnEdicion = id;
    this.esUsuarioActual = id === this.auth.usuarioActual()?.id;

    this.usuarioService.obtenerPorId$(id).subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        this.form.patchValue({ nombre: usuario.nombre, rol: usuario.rol });
        // Un admin no puede quitarse su propio rol de admin por accidente
        // y quedar bloqueado fuera de la sección de usuarios.
        if (this.esUsuarioActual) {
          this.form.get('rol')?.disable();
        }
      },
      error: () => (this.mensajeError = 'No se pudo cargar el usuario solicitado.'),
    });
  }

  campoInvalido(nombre: string): boolean {
    const control = this.form.get(nombre);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  guardar(): void {
    this.mensajeError = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.usuarioService.actualizar(this.idEnEdicion, this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/usuarios']),
      error: () => (this.mensajeError = 'No se pudo guardar el usuario. Intenta nuevamente.'),
    });
  }

  cancelar(): void {
    this.router.navigate(['/usuarios']);
  }
}
