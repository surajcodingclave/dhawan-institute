export interface Period {
  periodNo: number;
  startTime: string;
  endTime: string;
}

export interface TimetableSlot {
  periodNo: number;
  subject: string;
  teacher: string;
  teacherId: string;
}

export interface DaySchedule {
  day: string;
  slots: TimetableSlot[];
}

export interface ClassTimetable {
  periods?: Period[];
  class: number;
  section: string;
  schedule: DaySchedule[];
}

export const periods: Period[] = [
  { periodNo: 1, startTime: '8:00 AM', endTime: '8:40 AM' },
  { periodNo: 2, startTime: '8:40 AM', endTime: '9:20 AM' },
  { periodNo: 3, startTime: '9:20 AM', endTime: '10:00 AM' },
  { periodNo: 4, startTime: '10:20 AM', endTime: '11:00 AM' },  // After short break 10:00-10:20
  { periodNo: 5, startTime: '11:00 AM', endTime: '11:40 AM' },
  { periodNo: 6, startTime: '11:40 AM', endTime: '12:20 PM' },
  { periodNo: 7, startTime: '12:50 PM', endTime: '1:30 PM' },   // After lunch 12:20-12:50
  { periodNo: 8, startTime: '1:30 PM', endTime: '2:10 PM' },
];

export const classTimetable: ClassTimetable = {
  class: 10,
  section: 'A',
  schedule: [
    {
      day: 'Monday',
      slots: [
        { periodNo: 1, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 2, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 3, subject: 'Science (Physics)', teacher: 'Smt. Anupama Shukla', teacherId: 'TCH002' },
        { periodNo: 4, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 5, subject: 'Social Science', teacher: 'Shri Mohammad Asif', teacherId: 'TCH007' },
        { periodNo: 6, subject: 'Computer Science', teacher: 'Shri Pankaj Srivastava', teacherId: 'TCH009' },
        { periodNo: 7, subject: 'Physical Education', teacher: 'Shri Vijay Pratap Singh', teacherId: 'TCH011' },
        { periodNo: 8, subject: 'Science (Chemistry)', teacher: 'Shri Arvind Kumar Tiwari', teacherId: 'TCH003' },
      ],
    },
    {
      day: 'Tuesday',
      slots: [
        { periodNo: 1, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 2, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 3, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 4, subject: 'Science (Biology)', teacher: 'Smt. Kavita Bajpai', teacherId: 'TCH004' },
        { periodNo: 5, subject: 'Social Science', teacher: 'Smt. Prerna Saxena', teacherId: 'TCH008' },
        { periodNo: 6, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 7, subject: 'Art', teacher: 'Shri Rakesh Chandra', teacherId: 'TCH014' },
        { periodNo: 8, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
      ],
    },
    {
      day: 'Wednesday',
      slots: [
        { periodNo: 1, subject: 'Science (Physics)', teacher: 'Smt. Anupama Shukla', teacherId: 'TCH002' },
        { periodNo: 2, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 3, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 4, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 5, subject: 'Computer Science (Lab)', teacher: 'Shri Pankaj Srivastava', teacherId: 'TCH009' },
        { periodNo: 6, subject: 'Computer Science (Lab)', teacher: 'Shri Pankaj Srivastava', teacherId: 'TCH009' },
        { periodNo: 7, subject: 'Social Science', teacher: 'Shri Mohammad Asif', teacherId: 'TCH007' },
        { periodNo: 8, subject: 'Music', teacher: 'Smt. Nandini Tripathi', teacherId: 'TCH015' },
      ],
    },
    {
      day: 'Thursday',
      slots: [
        { periodNo: 1, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 2, subject: 'Science (Chemistry)', teacher: 'Shri Arvind Kumar Tiwari', teacherId: 'TCH003' },
        { periodNo: 3, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 4, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 5, subject: 'Science (Biology)', teacher: 'Smt. Kavita Bajpai', teacherId: 'TCH004' },
        { periodNo: 6, subject: 'Social Science', teacher: 'Smt. Prerna Saxena', teacherId: 'TCH008' },
        { periodNo: 7, subject: 'Physical Education', teacher: 'Shri Vijay Pratap Singh', teacherId: 'TCH011' },
        { periodNo: 8, subject: 'Mathematics', teacher: 'Smt. Rekha Pandey', teacherId: 'TCH010' },
      ],
    },
    {
      day: 'Friday',
      slots: [
        { periodNo: 1, subject: 'Science (Physics)', teacher: 'Smt. Anupama Shukla', teacherId: 'TCH002' },
        { periodNo: 2, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 3, subject: 'Social Science', teacher: 'Shri Mohammad Asif', teacherId: 'TCH007' },
        { periodNo: 4, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 5, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 6, subject: 'Science (Chemistry Lab)', teacher: 'Shri Arvind Kumar Tiwari', teacherId: 'TCH003' },
        { periodNo: 7, subject: 'Science (Chemistry Lab)', teacher: 'Shri Arvind Kumar Tiwari', teacherId: 'TCH003' },
        { periodNo: 8, subject: 'Library', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
      ],
    },
    {
      day: 'Saturday',
      slots: [
        { periodNo: 1, subject: 'Mathematics', teacher: 'Dr. Raghunath Prasad', teacherId: 'TCH001' },
        { periodNo: 2, subject: 'Science (Biology)', teacher: 'Smt. Kavita Bajpai', teacherId: 'TCH004' },
        { periodNo: 3, subject: 'English', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
        { periodNo: 4, subject: 'Social Science', teacher: 'Smt. Prerna Saxena', teacherId: 'TCH008' },
        { periodNo: 5, subject: 'Hindi', teacher: 'Smt. Sunita Devi', teacherId: 'TCH006' },
        { periodNo: 6, subject: 'Computer Science', teacher: 'Shri Pankaj Srivastava', teacherId: 'TCH009' },
        { periodNo: 7, subject: 'Art', teacher: 'Shri Rakesh Chandra', teacherId: 'TCH014' },
        { periodNo: 8, subject: 'Class Assembly', teacher: 'Shri Devendra Nath Mishra', teacherId: 'TCH005' },
      ],
    },
  ],
};
