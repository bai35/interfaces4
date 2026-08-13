import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EstudianteService } from '../../services/estudiante.service';

@Component({
  selector: 'app-estudiante-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './estudiante-form.component.html',
})
export class EstudianteFormComponent implements OnInit {
  form!: FormGroup;
  modoEdicion = false;
  idEnEdicion: string | null = null;
  mensajeError = '';

  constructor(
    private fb: FormBuilder,
    private estudianteService: EstudianteService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombres: ['', [Validators.required, Validators.minLength(2)]],
      apellidos: ['', [Validators.required, Validators.minLength(2)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      fechaNacimiento: ['', [Validators.required]],
    });

    this.estudianteService.cargar();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.estudianteService.obtenerPorId$(id).subscribe({
        next: (estudiante) => {
          this.modoEdicion = true;
          this.idEnEdicion = id;
          this.form.patchValue(estudiante);
        },
        error: () => (this.mensajeError = 'No se pudo cargar el estudiante solicitado.'),
      });
    }
  }

  get f() {
    return this.form.controls;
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

    const dniDuplicado = this.estudianteService
      .getAll()
      .some((e) => e.dni === this.form.value.dni && e.id !== this.idEnEdicion);

    if (dniDuplicado) {
      this.mensajeError = 'Ya existe un estudiante registrado con ese DNI.';
      return;
    }

    const operacion =
      this.modoEdicion && this.idEnEdicion
        ? this.estudianteService.actualizar(this.idEnEdicion, this.form.value)
        : this.estudianteService.registrar(this.form.value);

    operacion.subscribe({
      next: () => this.router.navigate(['/estudiantes']),
      error: () => (this.mensajeError = 'No se pudo guardar el estudiante. Intenta nuevamente.'),
    });
  }

  cancelar(): void {
    this.router.navigate(['/estudiantes']);
  }
}
