import { Component, EventEmitter, Input, Output, TemplateRef, ContentChild } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Describe una columna de la tabla genérica: qué propiedad mostrar
 * y con qué encabezado.
 */
export interface ColumnaTabla<T> {
  encabezado: string;
  /** Función que extrae el valor a mostrar a partir de la fila */
  valor: (fila: T) => string;
}

/**
 * Componente de tabla reutilizable: recibe filas y columnas genéricas
 * y emite eventos de editar/eliminar. Se usa en Estudiantes, Docentes,
 * Cursos y Matrículas para no repetir el HTML de la tabla cuatro veces.
 */
@Component({
  selector: 'app-tabla-generica',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabla-generica.component.html',
  styleUrl: './tabla-generica.component.css',
})
export class TablaGenericaComponent<T extends { id: string }> {
  @Input() columnas: ColumnaTabla<T>[] = [];
  @Input() filas: T[] = [];
  @Input() mensajeVacio = 'No hay registros para mostrar.';
  @Input() mostrarAcciones = true;

  @Output() editar = new EventEmitter<T>();
  @Output() eliminar = new EventEmitter<T>();

  onEditar(fila: T): void {
    this.editar.emit(fila);
  }

  onEliminar(fila: T): void {
    this.eliminar.emit(fila);
  }
}
