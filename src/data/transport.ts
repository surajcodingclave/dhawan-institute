export interface Stop {
  name: string;
  time: string;
}

export interface Route {
  id: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  conductorName: string;
  stops: Stop[];
  totalStudents: number;
}

export const routes: Route[] = [
  {
    id: 'RT001',
    routeName: 'Gomti Nagar - School',
    vehicleNo: 'UP 32 AT 1234',
    driverName: 'Rambabu Pal',
    driverPhone: '9415501234',
    conductorName: 'Shyam Lal',
    stops: [
      { name: 'Gomti Nagar Extension', time: '7:00 AM' },
      { name: 'Vibhuti Khand', time: '7:08 AM' },
      { name: 'Vishwas Khand', time: '7:15 AM' },
      { name: 'Vinay Khand', time: '7:22 AM' },
      { name: 'Gomti Nagar Main', time: '7:30 AM' },
      { name: 'Lohia Path Crossing', time: '7:38 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 48,
  },
  {
    id: 'RT002',
    routeName: 'Hazratganj - School',
    vehicleNo: 'UP 32 BT 5678',
    driverName: 'Munna Singh',
    driverPhone: '9839612345',
    conductorName: 'Raju Prasad',
    stops: [
      { name: 'Hazratganj Main Road', time: '7:05 AM' },
      { name: 'GPO Chauraha', time: '7:12 AM' },
      { name: 'Vidhan Sabha Marg', time: '7:20 AM' },
      { name: 'Burlington Crossing', time: '7:28 AM' },
      { name: 'Nishatganj', time: '7:35 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 42,
  },
  {
    id: 'RT003',
    routeName: 'Indira Nagar - School',
    vehicleNo: 'UP 32 CT 9012',
    driverName: 'Kallu Yadav',
    driverPhone: '7080723456',
    conductorName: 'Bablu Verma',
    stops: [
      { name: 'Indira Nagar Sector 18', time: '7:00 AM' },
      { name: 'Indira Nagar Sector 12', time: '7:10 AM' },
      { name: 'Munshipulia', time: '7:18 AM' },
      { name: 'Faizabad Road', time: '7:25 AM' },
      { name: 'Chinhat Tiraha', time: '7:35 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 45,
  },
  {
    id: 'RT004',
    routeName: 'Aliganj - School',
    vehicleNo: 'UP 32 DT 3456',
    driverName: 'Pappu Kumar',
    driverPhone: '8953834567',
    conductorName: 'Dinesh Gupta',
    stops: [
      { name: 'Aliganj Puraniya Chauraha', time: '7:00 AM' },
      { name: 'Kapoorthala', time: '7:08 AM' },
      { name: 'Sector O, Aliganj', time: '7:15 AM' },
      { name: 'Nirala Nagar', time: '7:23 AM' },
      { name: 'Lucknow University Gate', time: '7:32 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 40,
  },
  {
    id: 'RT005',
    routeName: 'Mahanagar - School',
    vehicleNo: 'UP 32 ET 7890',
    driverName: 'Suresh Tiwari',
    driverPhone: '9454945678',
    conductorName: 'Mohan Lal',
    stops: [
      { name: 'Mahanagar PNB Colony', time: '7:10 AM' },
      { name: 'Mahanagar Sector C', time: '7:18 AM' },
      { name: 'Butler Palace', time: '7:25 AM' },
      { name: 'Lalbagh', time: '7:32 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 35,
  },
  {
    id: 'RT006',
    routeName: 'Alambagh - Rajajipuram - School',
    vehicleNo: 'UP 32 FT 2345',
    driverName: 'Harish Chandra',
    driverPhone: '7388356789',
    conductorName: 'Vijay Kumar',
    stops: [
      { name: 'Alambagh Bus Station', time: '6:55 AM' },
      { name: 'Transport Nagar', time: '7:02 AM' },
      { name: 'Rajajipuram Sector B', time: '7:12 AM' },
      { name: 'Rajajipuram Sector C', time: '7:18 AM' },
      { name: 'Talkatora', time: '7:28 AM' },
      { name: 'Daliganj', time: '7:38 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 52,
  },
  {
    id: 'RT007',
    routeName: 'Chinhat - School',
    vehicleNo: 'UP 32 GT 6789',
    driverName: 'Bhola Nath',
    driverPhone: '9336667890',
    conductorName: 'Rajesh Pandey',
    stops: [
      { name: 'Chinhat Industrial Area', time: '7:05 AM' },
      { name: 'Chinhat Bazaar', time: '7:12 AM' },
      { name: 'Engineering College Crossing', time: '7:20 AM' },
      { name: 'IT Chauraha', time: '7:30 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 38,
  },
  {
    id: 'RT008',
    routeName: 'Jankipuram - School',
    vehicleNo: 'UP 32 HT 0123',
    driverName: 'Santosh Mishra',
    driverPhone: '8400778901',
    conductorName: 'Arvind Sahu',
    stops: [
      { name: 'Jankipuram Extension', time: '6:55 AM' },
      { name: 'Jankipuram Sector F', time: '7:03 AM' },
      { name: 'Sitapur Road Crossing', time: '7:12 AM' },
      { name: 'Madiaon', time: '7:20 AM' },
      { name: 'Kukrail', time: '7:30 AM' },
      { name: 'Polytechnic Crossing', time: '7:38 AM' },
      { name: 'School Campus', time: '7:50 AM' },
    ],
    totalStudents: 46,
  },
];
