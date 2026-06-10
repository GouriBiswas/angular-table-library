import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import {
  ColDef,
  GridOptions,
  ModuleRegistry,
  AllCommunityModule,
  CsvExportParams,
} from 'ag-grid-community';
import { CardTableDatasource } from '../dashboard.module';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'lib-card-tables',
  templateUrl: './card-tables.component.html',
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
    `,
  ],
  standalone: false,
})
export class CardTablesComponent implements OnChanges {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() unit: string = '';
  @Input() columnDefs: ColDef[] = [];
  @Input() rowData: any[] = [];
  @Input() datasource: CardTableDatasource | null = null;
  @Input() filterOptions: string[] = [];
  @Input() selectedFilter: string = '';
  @Input() theme: 'dark' | 'light' = 'dark';
  @Output() filterChange = new EventEmitter<string>();

  internalColDefs: ColDef[] = [];
  currentPage = 0;
  pageSize = 10;

  columnVisibility: { field: string; headerName: string; visible: boolean }[] = [];
  showVisibilityPanel = false;
  pageSizeOptions = [10, 50];

  filteredRowCount = 0;
  totalRowCount = 0;
  isLoading = false;
  isPdfLoading = false;

  // ✅ tracks whether first successful data load has happened
  private firstLoadComplete = false;

  private serverCachedRows: any[] = [];

  constructor(private cdr: ChangeDetectorRef) {}

  get isServerSide(): boolean {
    return !!this.datasource;
  }

  get minGridWidth(): string {
    const colCount = this.internalColDefs.length;
    return `${colCount * 120}px`;
  }

  get totalPages(): number {
    if (this.pageSize > 10 && !this.isServerSide) return 1;
    const count = this.isServerSide ? this.totalRowCount : this.filteredRowCount;
    if (count === 0) return 1;
    return Math.ceil(count / this.pageSize);
  }

  get pageInfo(): string {
    const count = this.isServerSide ? this.totalRowCount : this.filteredRowCount;
    // ✅ show loading state until first load completes
    if (this.isServerSide && !this.firstLoadComplete) return 'Loading...';
    if (count === 0) return '0 of 0';
    if (this.pageSize > 10 && !this.isServerSide) {
      return `1 to ${count} of ${count}`;
    }
    const start = this.currentPage * this.pageSize + 1;
    const end = Math.min((this.currentPage + 1) * this.pageSize, count);
    return `${start} to ${end} of ${count}`;
  }

  readonly ROW_H = 36;
  readonly HDR_H = 40;
  readonly FILTER_H = 36;
  readonly MAX_VISIBLE_ROWS = 10;

  get tableHeight(): number {
    return this.HDR_H + this.FILTER_H + this.MAX_VISIBLE_ROWS * this.ROW_H + 2;
  }

  get agThemeClass(): string {
    return this.theme === 'light' ? 'ag-theme-alpine-light' : 'ag-theme-alpine-dark';
  }

  // ============================
  // CLIENT SIDE grid options
  // ============================
  private clientGridOptions: GridOptions = {
    rowModelType: 'clientSide',
    pagination: true,
    paginationPageSize: 10,
    suppressPaginationPanel: true,
    animateRows: false,
    rowHeight: 36,
    headerHeight: 40,
    floatingFiltersHeight: 36,
    suppressCellFocus: true,
    suppressHorizontalScroll: true,
    domLayout: 'normal',
    onGridReady: (params) => {
      this.gridApi = params.api;
      params.api.sizeColumnsToFit();
      this.filteredRowCount = params.api.getDisplayedRowCount();
      this.totalRowCount = this.rowData?.length ?? 0;
    },
    onGridSizeChanged: (params) => {
      params.api.sizeColumnsToFit();
    },
    onFilterChanged: (params) => {
      this.filteredRowCount = params.api.getDisplayedRowCount();
      this.currentPage = 0;
      params.api.paginationGoToFirstPage();
    },
    onPaginationChanged: (params) => {
      this.currentPage = params.api.paginationGetCurrentPage();
      this.filteredRowCount = params.api.getDisplayedRowCount();
    },
    defaultColDef: {
      sortable: true,
      filter: false,
      floatingFilter: false,
      resizable: false,
      flex: 1,
      minWidth: 100,
      suppressHeaderMenuButton: true,
      suppressFloatingFilterButton: true,
    },
  };

  // ============================
  // SERVER SIDE grid options
  // ============================
  private serverGridOptions: GridOptions = {
    rowModelType: 'infinite',
    infiniteInitialRowCount: 10,
    cacheBlockSize: 10,
    maxBlocksInCache: 10,
    pagination: true,
    paginationPageSize: 10,
    suppressPaginationPanel: true,
    animateRows: false,
    rowHeight: 36,
    headerHeight: 40,
    floatingFiltersHeight: 36,
    suppressCellFocus: true,
    suppressHorizontalScroll: true, // ✅ our wrapper div handles horizontal scroll
    domLayout: 'normal',
    onGridReady: (params) => {
      this.gridApi = params.api;
      if (this.datasource) {
        this.applyServerDatasource();
      }
      setTimeout(() => params.api.sizeColumnsToFit(), 0);
    },
    onGridSizeChanged: (params) => {
      params.api.sizeColumnsToFit();
    },
    onPaginationChanged: (params) => {
      // ✅ only update currentPage after first load is complete
      // prevents overwriting correct values with 0 on initial AG Grid init
      if (!this.firstLoadComplete) return;
      setTimeout(() => {
        this.currentPage = params.api.paginationGetCurrentPage();
        this.cdr.detectChanges();
      }, 0);
    },
    onSortChanged: () => {
      if (this.isServerSide) {
        this.gridApi?.paginationGoToFirstPage();
        this.applyServerDatasource();
      }
    },
    onFilterChanged: () => {
      if (this.isServerSide) {
        this.currentPage = 0;
        this.firstLoadComplete = false; // ✅ reset on filter change — new data load
        this.gridApi?.paginationGoToFirstPage();
        this.applyServerDatasource();
      }
    },
    defaultColDef: {
      sortable: true,
      filter: false,
      floatingFilter: false,
      resizable: true,
      flex: 1,
      minWidth: 120,
      suppressHeaderMenuButton: true,
      suppressFloatingFilterButton: true,
    },
  };

  get gridOptions(): GridOptions {
    return this.isServerSide ? this.serverGridOptions : this.clientGridOptions;
  }

  private gridApi: any;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['columnDefs'] || changes['rowData'] || changes['datasource']) {
      this.buildInternalColDefs();
      this.buildColumnVisibility();
      this.currentPage = 0;

      if (!this.isServerSide) {
        this.filteredRowCount = this.rowData?.length ?? 0;
        this.totalRowCount = this.rowData?.length ?? 0;
      }

      if (changes['datasource'] && this.gridApi && this.datasource) {
        this.firstLoadComplete = false; // ✅ reset on new datasource
        this.applyServerDatasource();
      }
    }
    if (changes['filterOptions'] && this.filterOptions?.length && !this.selectedFilter) {
      this.selectedFilter = this.filterOptions[0];
    }
  }

  private getActiveFilters(): { field: string; value: string }[] {
    const filterModel = this.gridApi?.getFilterModel() ?? {};
    return Object.keys(filterModel)
      .filter((key) => filterModel[key]?.filter !== undefined && filterModel[key].filter !== '')
      .map((key) => ({ field: key, value: String(filterModel[key].filter).toLowerCase() }));
  }

  private applyServerDatasource(): void {
    if (!this.datasource || !this.gridApi) return;

    const currentSortModel =
      this.gridApi
        .getColumnState()
        ?.filter((col: any) => col.sort)
        ?.map((col: any) => ({ colId: col.colId, sort: col.sort })) ?? [];

    const activeFilters = this.getActiveFilters();
    const hasMultipleFilters = activeFilters.length > 1;
    const primaryFilter = activeFilters.length > 0 ? activeFilters[0] : null;

    const agDatasource = {
      getRows: (params: any) => {
        this.isLoading = true;
        this.datasource!.getRows({
          startRow: params.startRow,
          endRow: params.endRow,
          sortModel: currentSortModel,
          filterModel: primaryFilter
            ? { [primaryFilter.field]: { filter: primaryFilter.value } }
            : {},
          success: ({ rowData, rowCount }) => {
            this.isLoading = false;

            let finalData = rowData;

            if (hasMultipleFilters) {
              const remainingFilters = activeFilters.slice(1);
              finalData = rowData.filter((row: any) =>
                remainingFilters.every((f) => {
                  const cellVal = String(row[f.field] ?? '').toLowerCase();
                  return cellVal.includes(f.value);
                }),
              );
            }

            // ✅ set counts BEFORE successCallback so they're ready immediately
            this.totalRowCount = rowCount;
            this.filteredRowCount = rowCount;

            this.serverCachedRows = [
              ...this.serverCachedRows.slice(0, params.startRow),
              ...finalData,
            ];

            params.successCallback(finalData, rowCount);

            // ✅ after AG Grid processes the data, read currentPage and mark load complete
            setTimeout(() => {
              if (this.gridApi) {
                this.currentPage = this.gridApi.paginationGetCurrentPage();
                this.totalRowCount = rowCount;
                this.filteredRowCount = rowCount;
                this.firstLoadComplete = true; // ✅ now pagination display is unlocked
                this.cdr.detectChanges();       // ✅ force Angular to re-render immediately
              }
            }, 0);
          },
          fail: () => {
            this.isLoading = false;
            params.failCallback();
          },
        });
      },
    };

    this.serverCachedRows = [];
    this.firstLoadComplete = false; // ✅ reset before each new datasource apply
    this.gridApi.purgeInfiniteCache();
    this.gridApi.setGridOption('datasource', agDatasource);
  }

  private fetchAllServerRows(): Promise<any[]> {
    return new Promise((resolve) => {
      if (!this.datasource) {
        resolve([]);
        return;
      }

      const allRows: any[] = [];
      const batchSize = 100;
      const total = this.totalRowCount;

      if (total === 0) {
        resolve([]);
        return;
      }

      const batches: { start: number; end: number }[] = [];
      for (let i = 0; i < total; i += batchSize) {
        batches.push({ start: i, end: Math.min(i + batchSize, total) });
      }

      const currentSortModel =
        this.gridApi
          ?.getColumnState()
          ?.filter((col: any) => col.sort)
          ?.map((col: any) => ({ colId: col.colId, sort: col.sort })) ?? [];

      const activeFilters = this.getActiveFilters();
      const primaryFilter = activeFilters.length > 0 ? activeFilters[0] : null;

      const fetchBatch = (index: number) => {
        if (index >= batches.length) {
          resolve(allRows);
          return;
        }

        const { start, end } = batches[index];

        this.datasource!.getRows({
          startRow: start,
          endRow: end,
          sortModel: currentSortModel,
          filterModel: primaryFilter
            ? { [primaryFilter.field]: { filter: primaryFilter.value } }
            : {},
          success: ({ rowData }) => {
            const activeFilters2 = this.getActiveFilters();
            const hasMultiple = activeFilters2.length > 1;
            let finalData = rowData;
            if (hasMultiple) {
              const remaining = activeFilters2.slice(1);
              finalData = rowData.filter((row: any) =>
                remaining.every((f) =>
                  String(row[f.field] ?? '')
                    .toLowerCase()
                    .includes(f.value),
                ),
              );
            }
            allRows.push(...finalData);
            fetchBatch(index + 1);
          },
          fail: () => {
            resolve(allRows);
          },
        });
      };

      fetchBatch(0);
    });
  }

  private buildInternalColDefs(): void {
    const numberFields = ['id', 'age', 'totalTime'];

    this.internalColDefs = (this.columnDefs ?? []).map((col, i) => {
      const isLast = i === this.columnDefs.length - 1;
      const isNumber = numberFields.includes(col.field ?? '');

      const consumerCellClass = (col as any).cellClass;
      let resolvedCellClass: string;

      if (consumerCellClass) {
        resolvedCellClass = consumerCellClass;
      } else if (isLast) {
        resolvedCellClass = 'cell-center';
      } else if (isNumber) {
        resolvedCellClass = 'cell-right';
      } else {
        resolvedCellClass = 'cell-normal';
      }

      return {
        ...col,
        filter: isNumber ? 'agNumberColumnFilter' : 'agTextColumnFilter',
        floatingFilter: true,
        suppressFloatingFilterButton: true,
        suppressHeaderMenuButton: true,
        cellClass: resolvedCellClass,
        headerClass: 'header-center',
        cellStyle: undefined,
      } as ColDef;
    });
  }

  private buildColumnVisibility(): void {
    this.columnVisibility = (this.columnDefs ?? []).map((col) => ({
      field: col.field ?? '',
      headerName: col.headerName ?? col.field ?? '',
      visible: true,
    }));
  }

  goFirst() { this.gridApi?.paginationGoToFirstPage(); }
  goPrev()  { this.gridApi?.paginationGoToPreviousPage(); }
  goNext()  { this.gridApi?.paginationGoToNextPage(); }
  goLast()  { this.gridApi?.paginationGoToLastPage(); }

  onGridReady(params: any) {
    this.gridApi = params.api;
    if (this.isServerSide) {
      this.applyServerDatasource();
      setTimeout(() => params.api.sizeColumnsToFit(), 100);
    } else {
      params.api.sizeColumnsToFit();
      this.filteredRowCount = params.api.getDisplayedRowCount();
      this.totalRowCount = this.rowData?.length ?? 0;
    }
  }

  onPageSizeChange(event: Event) {
    const size = +(event.target as HTMLSelectElement).value;
    this.pageSize = size;
    this.currentPage = 0;

    if (this.isServerSide) {
      this.firstLoadComplete = false; // ✅ reset — new page size = new load
      setTimeout(() => {
        this.gridApi?.setGridOption('cacheBlockSize', size);
        this.gridApi?.setGridOption('paginationPageSize', size);
        this.gridApi?.paginationSetPageSize(size);
        this.gridApi?.paginationGoToFirstPage();
        this.applyServerDatasource();
        this.gridApi?.sizeColumnsToFit();
      }, 0);
    } else {
      if (size > 10) {
        this.gridApi?.setGridOption('pagination', false);
        setTimeout(() => {
          this.filteredRowCount = this.gridApi?.getDisplayedRowCount() ?? 0;
          this.gridApi?.sizeColumnsToFit();
        }, 0);
      } else {
        this.gridApi?.setGridOption('pagination', true);
        setTimeout(() => {
          this.gridApi?.paginationSetPageSize(size);
          this.gridApi?.paginationGoToFirstPage();
          this.filteredRowCount = this.gridApi?.getDisplayedRowCount() ?? 0;
          this.gridApi?.sizeColumnsToFit();
        }, 0);
      }
    }
  }

  toggleColumnVisibility(field: string, visible: boolean) {
    const col = this.columnVisibility.find((c) => c.field === field);
    if (col) col.visible = visible;
    this.gridApi?.setColumnsVisible([field], visible);
    this.gridApi?.sizeColumnsToFit();
  }

  toggleVisibilityPanel() {
    this.showVisibilityPanel = !this.showVisibilityPanel;
  }

  downloadCSV() {
    const params: CsvExportParams = { fileName: `${this.title || 'export'}.csv` };
    this.gridApi?.exportDataAsCsv(params);
  }

  downloadPDF() {
    const visibleCols = this.columnVisibility.filter((c) => c.visible);
    const headers = visibleCols.map((c) => c.headerName);

    if (this.isServerSide) {
      this.isPdfLoading = true;
      this.fetchAllServerRows().then((allRows) => {
        const rows = allRows
          .filter((data) => !!data)
          .map((data) => visibleCols.map((c) => data[c.field] ?? ''));
        this.isPdfLoading = false;
        this.generatePDF(headers, rows);
      });
    } else {
      const rows: any[][] = [];
      this.gridApi?.forEachNodeAfterFilter((node: any) => {
        if (node.data) rows.push(visibleCols.map((c) => node.data?.[c.field] ?? ''));
      });
      this.generatePDF(headers, rows);
    }
  }

  private generatePDF(headers: string[], rows: any[][]) {
    const isDark = this.theme === 'dark';
    const html = `
      <html><head><title>${this.title}</title>
      <style>
        body{background:${isDark ? '#000' : '#fff'};font-family:sans-serif;padding:24px;}
        h2{color:${isDark ? '#fff' : '#111'};font-size:16px;margin-bottom:4px;}
        p{color:#9ca3af;font-size:13px;margin-bottom:16px;}
        table{width:100%;border-collapse:collapse;}
        th{background:${isDark ? '#4a4a4a' : '#f3f4f6'};color:${isDark ? '#fff' : '#111'};padding:8px 10px;text-align:left;font-size:12px;}
        td{padding:7px 10px;color:${isDark ? '#d1d5db' : '#374151'};font-size:12px;border-bottom:1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#e5e7eb'};}
      </style></head>
      <body>
        <h2>${this.title}</h2>
        <p>${this.value} ${this.unit}</p>
        <table>
          <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
          ${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}
        </table>
      </body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); win.close(); }, 500);
    }
  }

  onFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement)?.value;
    this.selectedFilter = value;
    this.filterChange.emit(value);
  }
}
