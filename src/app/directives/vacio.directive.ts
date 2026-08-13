import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

/**
 * Directiva estructural que muestra el contenido de su plantilla
 * únicamente cuando la colección recibida está vacía (length === 0).
 * Es el complemento natural de *ngIf para mostrar "no hay registros".
 *
 * Uso:
 * <div *appVacio="listaEstudiantes">No hay estudiantes registrados.</div>
 */
@Directive({
  selector: '[appVacio]',
  standalone: true,
})
export class VacioDirective {
  private mostrado = false;

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef
  ) {}

  @Input() set appVacio(coleccion: unknown[] | null | undefined) {
    const estaVacia = !coleccion || coleccion.length === 0;

    if (estaVacia && !this.mostrado) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.mostrado = true;
    } else if (!estaVacia && this.mostrado) {
      this.viewContainer.clear();
      this.mostrado = false;
    }
  }
}
