import { Directive, ElementRef, Input, OnChanges } from '@angular/core';
import { EstadoMatricula } from '../models/matricula.model';

/**
 * Directiva de atributo que aplica un color de fondo sutil a un
 * elemento (normalmente una fila <tr>) según el estado de matrícula
 * que se le pase. Evita repetir lógica de [ngClass] en cada tabla.
 *
 * Uso: <tr [appEstadoFila]="matricula.estado"> ... </tr>
 */
@Directive({
  selector: '[appEstadoFila]',
  standalone: true,
})
export class EstadoFilaDirective implements OnChanges {
  @Input('appEstadoFila') estado: EstadoMatricula | null = null;

  private coloresPorEstado: Record<EstadoMatricula, string> = {
    activa: '#eaf3ff',
    finalizada: '#e6f4ea',
    retirada: '#fbe9e7',
  };

  constructor(private elementRef: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    if (this.estado && this.coloresPorEstado[this.estado]) {
      this.elementRef.nativeElement.style.backgroundColor = this.coloresPorEstado[this.estado];
    } else {
      this.elementRef.nativeElement.style.backgroundColor = '';
    }
  }
}
