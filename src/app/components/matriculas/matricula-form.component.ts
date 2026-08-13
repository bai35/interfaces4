import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatriculaService } from '../../services/matricula.service';
import { EstudianteService } from '../../services/estudiante.service';
import { CursoService } from '../../services/curso.service';
import { Estudiante } from '../../models/estudiante.model';
import { Curso } from '../../models/curso.model';

@Component({
  selector: 'app-matricula-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './matricula-form.component.html',
})
export class MatriculaFormComponent implements OnInit {
  form!: FormGroup;
  estudiantes: Estudiante[] = [];
  cursos: Curso[] = [];
  mensajeError = '';

  constructor(
    private fb: FormBuilder,
    private matriculaService: MatriculaService,
    private estudianteService: EstudianteService,
    private cursoService: CursoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.estudianteService.data$.subscribe((estudiantes) => (this.estudiantes = estudiantes));
    this.cursoService.data$.subscribe((cursos) => (this.cursos = cursos));

    this.estudianteService.cargar();
    this.cursoService.cargar();
    // Necesario para que las validaciones de negocio (cupo, doble matrícula) usen datos frescos.
    this.matriculaService.cargar();

    this.form = this.fb.group({
      estudianteId: ['', Validators.required],
      cursoId: ['', Validators.required],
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

    this.matriculaService.registrar(this.form.value).subscribe((resultado) => {
      if (!resultado.exito) {
        this.mensajeError = resultado.error;
        return;
      }
      this.router.navigate(['/matriculas']);
    });
  }

  cancelar(): void {
    this.router.navigate(['/matriculas']);
  }
}
