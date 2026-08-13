import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CursoService } from '../../services/curso.service';
import { DocenteService } from '../../services/docente.service';
import { Curso } from '../../models/curso.model';
import { TablaGenericaComponent, ColumnaTabla } from '../shared/tabla-generica/tabla-generica.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-cursos-lista',
  standalone: true,
  imports: [CommonModule, TablaGenericaComponent, ConfirmDialogComponent],
  templateUrl: './cursos-lista.component.html',
})
export class CursosListaComponent implements OnInit {
  cursos: Curso[] = [];
  columnas: ColumnaTabla<Curso>[] = [];
  cursoAEliminar: Curso | null = null;
  mostrarConfirmacion = false;

  constructor(
    private cursoService: CursoService,
    private docenteService: DocenteService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.columnas = [
      { encabezado: 'Código', valor: (c) => c.codigo },
      { encabezado: 'Nombre', valor: (c) => c.nombre },
      { encabezado: 'Créditos', valor: (c) => String(c.creditos) },
      { encabezado: 'Ciclo', valor: (c) => c.ciclo },
      { encabezado: 'Cupo máx.', valor: (c) => String(c.cupoMaximo) },
      {
        encabezado: 'Docente asignado',
        valor: (c) => {
          if (!c.docenteId) return 'Sin asignar';
          const d = this.docenteService.getById(c.docenteId);
          return d ? `${d.apellidos}, ${d.nombres}` : 'Sin asignar';
        },
      },
    ];

    // Se suscribe a los cambios reactivos del servicio (GET /cursos) y también
    // carga los docentes para poder resolver el nombre del docente asignado.
    this.cursoService.data$.subscribe((cursos) => (this.cursos = cursos));
    this.docenteService.data$.subscribe();

    this.cursoService.cargar();
    this.docenteService.cargar();
  }

  irANuevo(): void {
    this.router.navigate(['/cursos/nuevo']);
  }

  onEditar(curso: Curso): void {
    this.router.navigate(['/cursos/editar', curso.id]);
  }

  onPedirEliminar(curso: Curso): void {
    this.cursoAEliminar = curso;
    this.mostrarConfirmacion = true;
  }

  onConfirmarEliminar(): void {
    if (this.cursoAEliminar) {
      // DELETE /cursos/:id — la lista se actualiza sola vía data$.
      this.cursoService.delete(this.cursoAEliminar.id).subscribe();
    }
    this.cerrarConfirmacion();
  }

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.cursoAEliminar = null;
  }
}
