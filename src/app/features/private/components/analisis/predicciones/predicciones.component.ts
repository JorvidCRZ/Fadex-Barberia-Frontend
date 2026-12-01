import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalisisService, AnalisisIA } from '@/app/core/services/analisis/AnalisisIA.service';

@Component({
  selector: 'app-predicciones',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './predicciones.html',
  styleUrls: ['./predicciones.scss'],
})
export class Predicciones implements OnInit {
  private analisisService = inject(AnalisisService);
  private cdr = inject(ChangeDetectorRef);

  analisis: AnalisisIA | null = null;
  cargando = false;
  error = '';

  ngOnInit() {
    this.cargarAnalisis();
  }

  cargarAnalisis() {
    this.cargando = true;
    this.error = '';
    this.analisis = null;
    this.cdr.markForCheck();

    this.analisisService.getPredicciones().subscribe({
      next: (data: AnalisisIA) => {
        this.analisis = data;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'No se pudo conectar con el servidor.';
        this.cargando = false;
        this.cdr.markForCheck();
      }
    });
  }

  contarPorNivel(nivel: string): number {
    return (this.analisis?.clientesEnRiesgo ?? [])
      .filter(c => c.nivelRiesgo === nivel).length;
  }
}