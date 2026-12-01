import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import { of, switchMap } from 'rxjs';
import { NotificationService } from '../../../../../core/services/common/notification.service';
import { RuletaEngineService } from '../../../../../core/services/ruleta/engine.service';
import { RuletaItemService } from '../../../../../core/services/ruleta/ruleta-item.service';
import { FidelizacionTarjetaResponse } from '../../../../../core/models/fidelizacion/tarjeta.model';
import { RecompensaObtenida } from '../../../../../core/models/ruleta/recompensa.model';
import { RuletaSegmento } from '../../../../../core/models/ruleta/ruleta-grafico.model';
import { PageResponse } from '../../../../../core/models/common/index.model';
import { RuletaItemResponse, TipoPremio } from '../../../../../core/models/ruleta/ruleta-item.model';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { RuletaGraficoComponent } from '../../../../../shared/components/ruleta/ruleta-grafico.component';

@Component({
  standalone: true,
  selector: 'app-mi-ruleta',
  imports: [RuletaGraficoComponent, EmptyStateComponent],
  templateUrl: './mi-ruleta.html',
})
export class MiRuletaComponent implements OnInit, OnChanges {
  @Input({ required: true }) tarjeta!: FidelizacionTarjetaResponse;
  @Input() activa = false;
  @Output() girado = new EventEmitter<RecompensaObtenida>();
  @ViewChild(RuletaGraficoComponent) ruletaGraficoRef?: RuletaGraficoComponent;

  private ruletaEngineService = inject(RuletaEngineService);
  private ruletaItemService = inject(RuletaItemService);
  private notify = inject(NotificationService);

  musicaActiva = false;
  cargando = true;
  error: string | null = null;
  ruletaNombre = '';
  segmentos: RuletaSegmento[] = [];

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['activa']) this.musicaActiva = this.activa;
    if (changes['tarjeta'] && !changes['tarjeta'].firstChange) this.cargar();
  }

  get interactiva(): boolean {
    return this.tarjeta.girosDisponibles > 0 && this.tarjeta.cicloActivo;
  }

  get textoBoton(): string {
    return this.interactiva ? 'Girar la ruleta' : 'Sin giros disponibles';
  }

  /** Click en el botón de la ruleta gráfica (modoServidor) */
  onGirarSolicitado(): void {
    if (!this.interactiva) {
      this.ruletaGraficoRef?.cancelarGiro();
      return;
    }

    this.ruletaEngineService.girarTarjeta(this.tarjeta.id).subscribe({
      next: (res) => {
        const recompensa = res.data;
        if (!recompensa) {
          this.ruletaGraficoRef?.cancelarGiro();
          this.notify.showError('No se recibió una recompensa válida del servidor.');
          return;
        }

        const segmentoBase: RuletaSegmento =
          this.segmentos.find((s) => Number(s.id) === recompensa.itemId) ?? {
            id: recompensa.itemId,
            label: recompensa.itemNombre,
            imagen: recompensa.itemImagen ?? '',
            color: recompensa.colorHex,
            tipoPremio: TipoPremio.CUPON,
            peso: 1,
          };

        this.ruletaGraficoRef?.girarHaciaResultado({ ...segmentoBase, data: recompensa });
        this.tarjeta.girosDisponibles = Math.max(0, this.tarjeta.girosDisponibles - 1);
        this.girado.emit(recompensa);
      },
      error: (err) => {
        this.ruletaGraficoRef?.cancelarGiro();
        this.notify.showHttpError(err, 'No se pudo girar la ruleta');
      },
    });
  }

  private cargar(): void {
    this.cargando = true;
    this.error = null;
    this.segmentos = [];

    this.ruletaEngineService
      .obtenerMiRuletaPorTarjeta(this.tarjeta.id)
      .pipe(
        switchMap((res) => {
          const ruleta = res.data;
          if (!ruleta?.ruletaId) {
            this.ruletaNombre = '';
            return of(null);
          }
          this.ruletaNombre = ruleta.nombre;
          return this.ruletaItemService.obtenerItemsActivosPorRuleta(ruleta.ruletaId);
        }),
      )
      .subscribe({
        next: (itemsRes) => {
          const rawData = itemsRes?.data as RuletaItemResponse[] | PageResponse<RuletaItemResponse> | undefined;
          const items: RuletaItemResponse[] = Array.isArray(rawData)
            ? rawData
            : Array.isArray(rawData?.content)
              ? rawData.content
              : [];
          this.segmentos = items
            .filter((item) => item.activo)
            .map((item) => ({
              id: item.itemId,
              label: item.nombre,
              sublabel: item.descripcion ?? `${item.probabilidad}%`,
              descripcion: item.descripcion,
              tipoPremio: item.tipoPremio,
              imagen: item.imagenUrl,
              peso: item.probabilidad,
              data: item,
            }));
          this.cargando = false;
        },
        error: (err) => {
          this.error = 'No se pudo cargar la ruleta.';
          this.cargando = false;
          this.notify.showHttpError(err, 'Error al cargar la ruleta');
        },
      });
  }
}