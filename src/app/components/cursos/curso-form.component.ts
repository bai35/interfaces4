import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CursoService } from '../../services/curso.service';
import { DocenteService } from '../../services/docente.service';
import { Docente } from '../../models/docente.model';

@Component({
  selector: 'app-curso-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './curso-form.component.html',
})
export class CursoFormComponent implements OnInit {
  form!: FormGroup;
  modoEdicion = false;
  idEnEdicion: string | null = null;
  docentes: Docente[] = [];
  mensajeError = '';

  constructor(
    private fb: FormBuilder,
    private cursoService: CursoService,
    private docenteService: DocenteService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.docenteService.data$.subscribe((docentes) => (this.docentes = docentes));
    this.docenteService.cargar();

    // Se mantiene el caché de cursos al día para la validación de código duplicado.
    this.cursoService.cargar();

    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      codigo: ['', [Validators.required, Validators.minLength(3)]],
      creditos: [3, [Validators.required, Validators.min(1), Validators.max(10)]],
      ciclo: ['2026-I', [Validators.required]],
      cupoMaximo: [30, [Validators.required, Validators.min(1), Validators.max(200)]],
      docenteId: [null],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      // GET /cursos/:id — trae el registro directo de la API para editarlo.
      this.cursoService.obtenerPorId$(id).subscribe({
        next: (curso) => {
          this.modoEdicion = true;
          this.idEnEdicion = id;
          this.form.patchValue(curso);
        },
        error: () => (this.mensajeError = 'No se pudo cargar el curso solicitado.'),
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

    const codigoDuplicado = this.cursoService
      .getAll()
      .some((c) => c.codigo === this.form.value.codigo && c.id !== this.idEnEdicion);

    if (codigoDuplicado) {
      this.mensajeError = 'Ya existe un curso con ese código.';
      return;
    }

    const docenteId = this.form.value.docenteId || null;

    const operacion =
      this.modoEdicion && this.idEnEdicion
        ? this.cursoService.actualizar(this.idEnEdicion, { ...this.form.value, docenteId })
        : this.cursoService.registrar({ ...this.form.value, docenteId });

    operacion.subscribe({
      next: () => this.router.navigate(['/cursos']),
      error: () => (this.mensajeError = 'No se pudo guardar el curso. Intenta nuevamente.'),
    });
  }

  cancelar(): void {
    this.router.navigate(['/cursos']);
  }
}
