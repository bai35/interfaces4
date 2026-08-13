import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DocenteService } from '../../services/docente.service';

@Component({
  selector: 'app-docente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './docente-form.component.html',
})
export class DocenteFormComponent implements OnInit {
  form!: FormGroup;
  modoEdicion = false;
  idEnEdicion: string | null = null;
  mensajeError = '';

  constructor(
    private fb: FormBuilder,
    private docenteService: DocenteService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombres: ['', [Validators.required, Validators.minLength(2)]],
      apellidos: ['', [Validators.required, Validators.minLength(2)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      correo: ['', [Validators.required, Validators.email]],
      especialidad: ['', [Validators.required, Validators.minLength(3)]],
    });

    this.docenteService.cargar();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.docenteService.obtenerPorId$(id).subscribe({
        next: (docente) => {
          this.modoEdicion = true;
          this.idEnEdicion = id;
          this.form.patchValue(docente);
        },
        error: () => (this.mensajeError = 'No se pudo cargar el docente solicitado.'),
      });
    }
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

    const dniDuplicado = this.docenteService
      .getAll()
      .some((d) => d.dni === this.form.value.dni && d.id !== this.idEnEdicion);

    if (dniDuplicado) {
      this.mensajeError = 'Ya existe un docente registrado con ese DNI.';
      return;
    }

    const operacion =
      this.modoEdicion && this.idEnEdicion
        ? this.docenteService.actualizar(this.idEnEdicion, this.form.value)
        : this.docenteService.registrar(this.form.value);

    operacion.subscribe({
      next: () => this.router.navigate(['/docentes']),
      error: () => (this.mensajeError = 'No se pudo guardar el docente. Intenta nuevamente.'),
    });
  }

  cancelar(): void {
    this.router.navigate(['/docentes']);
  }
}
