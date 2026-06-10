import { Component, signal } from '@angular/core';
import { DashboardModule, CardTableDatasource } from 'dashboard';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DashboardModule],
  templateUrl: './app.component.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('demo-app');

  // ============================
  // CLIENT SIDE column defs
  // ============================
  columnDefs = [
    { field: 'description', headerName: 'Description' },
    { field: 'department', headerName: 'Department Responsible' },
    { field: 'startTime', headerName: 'Start Time' },
    { field: 'endTime', headerName: 'End Time' },
    { field: 'totalTime', headerName: 'Total Time' },
  ];

  rowData = [
    {
      description: 'Crane not available',
      department: 'Electrical',
      startTime: '12:00:00',
      endTime: '12:10:00',
      totalTime: 10,
    },
    {
      description: 'Mill Not Ready',
      department: 'Electrical',
      startTime: '13:46:00',
      endTime: '13:52:00',
      totalTime: 6,
    },
    {
      description: 'Roller Table Issue',
      department: 'Electrical',
      startTime: '13:46:00',
      endTime: '13:52:00',
      totalTime: 6,
    },
    {
      description: 'Furnace Not Ready',
      department: 'Electrical',
      startTime: '13:10:00',
      endTime: '13:14:00',
      totalTime: 4,
    },
    {
      description: 'Slabs Not Available',
      department: 'Operation',
      startTime: '13:10:00',
      endTime: '13:14:00',
      totalTime: 4,
    },
    {
      description: 'Slab Stuck at RT-1',
      department: 'Operation',
      startTime: '13:10:00',
      endTime: '13:14:00',
      totalTime: 4,
    },
    {
      description: 'Slab Stuck at RT-1',
      department: 'Operation',
      startTime: '13:10:00',
      endTime: '13:14:00',
      totalTime: 4,
    },
    {
      description: 'Check 1',
      department: 'Something 1',
      startTime: '14:10:00',
      endTime: '13:14:00',
      totalTime: 3,
    },
    {
      description: 'Check 2',
      department: 'Something 2',
      startTime: '13:56:00',
      endTime: '13:14:00',
      totalTime: 4,
    },
    {
      description: 'Hydraulic Pressure Low',
      department: 'Mechanical',
      startTime: '09:05:00',
      endTime: '09:18:00',
      totalTime: 13,
    },
    {
      description: 'Motor Overheating',
      department: 'Electrical',
      startTime: '09:25:00',
      endTime: '09:40:00',
      totalTime: 15,
    },
    {
      description: 'PLC Comm Failure',
      department: 'Automation',
      startTime: '09:50:00',
      endTime: '10:05:00',
      totalTime: 15,
    },
    {
      description: 'Cooling Water Flow Low',
      department: 'Utility',
      startTime: '10:10:00',
      endTime: '10:22:00',
      totalTime: 12,
    },
    {
      description: 'Roll Gap Adjustment',
      department: 'Operation',
      startTime: '10:30:00',
      endTime: '10:44:00',
      totalTime: 14,
    },
    {
      description: 'Sensor Alignment Issue',
      department: 'Electrical',
      startTime: '10:50:00',
      endTime: '11:02:00',
      totalTime: 12,
    },
    {
      description: 'Material Handling Jam',
      department: 'Mechanical',
      startTime: '11:05:00',
      endTime: '11:25:00',
      totalTime: 20,
    },
    {
      description: 'Power Supply Fluctuation',
      department: 'Electrical',
      startTime: '11:30:00',
      endTime: '11:42:00',
      totalTime: 12,
    },
    {
      description: 'Conveyor Belt Misalign',
      department: 'Mechanical',
      startTime: '11:50:00',
      endTime: '12:10:00',
      totalTime: 20,
    },
    {
      description: 'Furnace Temperature Low',
      department: 'Operation',
      startTime: '12:15:00',
      endTime: '12:28:00',
      totalTime: 13,
    },
    {
      description: 'Encoder Signal Lost',
      department: 'Automation',
      startTime: '12:35:00',
      endTime: '12:48:00',
      totalTime: 13,
    },
    {
      description: 'Hydraulic Oil Leakage',
      department: 'Mechanical',
      startTime: '13:00:00',
      endTime: '13:22:00',
      totalTime: 22,
    },
    {
      description: 'Drive Not Responding',
      department: 'Electrical',
      startTime: '13:30:00',
      endTime: '13:44:00',
      totalTime: 14,
    },
    {
      description: 'Scale Formation High',
      department: 'Operation',
      startTime: '13:50:00',
      endTime: '14:05:00',
      totalTime: 15,
    },
    {
      description: 'Limit Switch Fault',
      department: 'Electrical',
      startTime: '14:10:00',
      endTime: '14:18:00',
      totalTime: 8,
    },
    {
      description: 'Cooling Fan Failure',
      department: 'Mechanical',
      startTime: '14:25:00',
      endTime: '14:40:00',
      totalTime: 15,
    },
    {
      description: 'Network Comm Delay',
      department: 'Automation',
      startTime: '14:45:00',
      endTime: '14:58:00',
      totalTime: 13,
    },
    {
      description: 'Billet Misfeed',
      department: 'Operation',
      startTime: '15:05:00',
      endTime: '15:20:00',
      totalTime: 15,
    },
    {
      description: 'Panel Door Open Alarm',
      department: 'Electrical',
      startTime: '15:25:00',
      endTime: '15:32:00',
      totalTime: 7,
    },
    {
      description: 'Grease Pump Not Working',
      department: 'Mechanical',
      startTime: '15:40:00',
      endTime: '15:55:00',
      totalTime: 15,
    },
  ];

  // ============================
  // SERVER SIDE column defs
  // ============================
  serverColumnDefs = [
    { field: 'id', headerName: 'ID', cellClass: 'cell-center' }, // center
    { field: 'firstName', headerName: 'First Name' }, // default left
    { field: 'lastName', headerName: 'Last Name' },
    { field: 'email', headerName: 'Email' },
    { field: 'phone', headerName: 'Phone' },
    { field: 'age', headerName: 'Age', cellClass: 'cell-right' }, 
    { field: 'gender', headerName: 'Gender' },
    { field: 'company', headerName: 'Company' },
    { field: 'department', headerName: 'Department' },
    { field: 'role', headerName: 'Role' },
  ];

  // ============================
  // SERVER SIDE datasource
  // Using dummyjson.com — 208 users, supports search/sort/pagination
  // ============================
  serverDatasource: CardTableDatasource = {
    getRows: (params) => {
      const { startRow, endRow, sortModel, filterModel } = params;
      const limit = endRow - startRow;

      let sortQuery = '';
      if (sortModel.length > 0) {
        sortQuery = `&sortBy=${sortModel[0].colId}&order=${sortModel[0].sort}`;
      }

      // use only the primary filter field value for API call
      const filterKeys = Object.keys(filterModel);
      const hasFilter = filterKeys.length > 0 && filterModel[filterKeys[0]]?.filter;
      const searchTerm = hasFilter ? encodeURIComponent(filterModel[filterKeys[0]].filter) : '';

      const url = hasFilter
        ? `https://dummyjson.com/users/search?q=${searchTerm}&limit=${limit}&skip=${startRow}${sortQuery}`
        : `https://dummyjson.com/users?limit=${limit}&skip=${startRow}${sortQuery}`;

      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          const rowData = data.users.map((u: any) => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            phone: u.phone,
            age: u.age,
            gender: u.gender,
            company: u.company?.name ?? '',
            department: u.company?.department ?? '',
            role: u.role,
          }));

          params.success({
            rowData,
            rowCount: data.total,
          });
        })
        .catch(() => params.fail());
    },
  };
  onFilterChanged(value: string) {
    console.log('Filter selected:', value);
  }
}
