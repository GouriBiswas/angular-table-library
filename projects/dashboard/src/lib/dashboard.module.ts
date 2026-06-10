import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgGridModule } from 'ag-grid-angular';
import { CardTablesComponent } from './card-tables/card-tables.component';

// ✅ Single source of truth for interface
export interface CardTableDatasource {
  getRows: (params: {
    startRow: number;
    endRow: number;
    sortModel: { colId: string; sort: string }[];
    filterModel: Record<string, any>;
    success: (data: { rowData: any[]; rowCount: number }) => void;
    fail: () => void;
  }) => void;
}

@NgModule({
  declarations: [CardTablesComponent],
  imports: [CommonModule, AgGridModule],
  exports: [CardTablesComponent],
})
export class DashboardModule {}