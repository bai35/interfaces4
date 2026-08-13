import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DocenteService } from '../../services/docente.service';
import { Docente } from '../../models/docente.model';
import { TablaGenericaComponent, ColumnaTabla } from '../shared/tabla-generica/tabla-generica.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';

@Component({
  selector: 'app-docentes-lista',
  standalone: true,
  imports: [CommonModule, TablaGenericaComponent, ConfirmDialogComponent],
  templateUrl: './docentes-lista.component.html',
})
export class DocentesListaComponent implements OnInit {
  docentes: Docente[] = [];
  columnas: ColumnaTabla<Docente>[] = [];
  docenteAEliminar: Docente | null = null;
  mostrarConfirmacion = false;

  private nombreCompletoPipe = new NombreCompletoPipe();

  constructor(private docenteService: DocenteService, private router: Router) {}

  ngOnInit(): void {
    this.columnas = [
      { encabezado: 'Nombre completo', valor: (d) => this.nombreCompletoPipe.transform(d) },
      { encabezado: 'DNI', valor: (d) => d.dni },
      { encabezado: 'Correo', valor: (d) => d.correo },
      { encabezado: 'Especialidad', valor: (d) => d.especialidad },
    ];

    this.docenteService.data$.subscribe((docentes) => (this.docentes = docentes));
    this.docenteService.cargar();
  }

  irANuevo(): void {
    this.router.navigate(['/docentes/nuevo']);
  }

  onEditar(docente: Docente): void {
    this.router.navigate(['/docentes/editar', docente.id]);
  }

  onPedirEliminar(docente: Docente): void {
    this.docenteAEliminar = docente;
    this.mostrarConfirmacion = true;
  }

  onConfirmarEliminar(): void {
    if (this.docenteAEliminar) {
      this.docenteService.delete(this.docenteAEliminar.id).subscribe();
    }
    this.cerrarConfirmacion();
  }

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.docenteAEliminar = null;
  }
}
