import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { GiroResponse } from '@/app/core/models/ruleta/giro.model';
import { EmptyStateComponent } from '@/app/shared/components/empty-state/empty-state.component';

@Component({
    selector: 'app-giro-table',
    standalone: true,
    imports: [CommonModule, TableModule, EmptyStateComponent],
    templateUrl: './giro-table.html',
})
export class GiroTableComponent {
    @Output() lazyLoad = new EventEmitter<TableLazyLoadEvent>();
    @Input({ required: true }) giros: GiroResponse[] = [];
    @Input() cargado = false;
    @Input() totalRecords = 0;
    @Input() rows = 20;
}