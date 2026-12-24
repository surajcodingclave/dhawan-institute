export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'Academic' | 'Event' | 'Holiday' | 'General';
  priority: 'High' | 'Medium' | 'Low';
  audience: 'All' | 'Teachers' | 'Students' | 'Parents';
}

export const announcements: Announcement[] = [
  {
    id: 'ANN001',
    title: 'Annual Day Celebration 2026',
    content: 'The Annual Day function will be held on 15th April 2026 at the school auditorium. All parents are cordially invited. Students participating in cultural programmes must attend rehearsals from 7th April onwards. Theme this year: Ek Bharat Shreshtha Bharat.',
    date: '2026-03-28',
    category: 'Event',
    priority: 'High',
    audience: 'All',
  },
  {
    id: 'ANN002',
    title: 'Summer Vacation Schedule',
    content: 'Summer vacation will commence from 16th May 2026 and school will reopen on 1st July 2026. Summer holiday homework will be distributed by class teachers before 10th May. Students must complete all assignments before the school reopens.',
    date: '2026-03-25',
    category: 'Holiday',
    priority: 'High',
    audience: 'All',
  },
  {
    id: 'ANN003',
    title: 'CBSE Board Exam Results - Class X & XII',
    content: 'CBSE Board examination results for Class X and Class XII are expected by the third week of May 2026. Students can check their results on the official CBSE website. School office will also provide marksheets. Contact the exam cell for any queries.',
    date: '2026-04-01',
    category: 'Academic',
    priority: 'High',
    audience: 'Students',
  },
  {
    id: 'ANN004',
    title: 'Parent-Teacher Meeting (PTM)',
    content: 'Parent-Teacher Meeting for Classes I to VIII will be held on 5th April 2026 from 9:00 AM to 1:00 PM. Parents are requested to carry their ward\'s report card. Meeting with individual subject teachers can be arranged on request.',
    date: '2026-03-30',
    category: 'Academic',
    priority: 'Medium',
    audience: 'Parents',
  },
  {
    id: 'ANN005',
    title: 'New Admission Open for 2026-27',
    content: 'Admissions for the academic session 2026-27 are now open for Classes Nursery to IX and XI. Registration forms are available at the school office and on the website. Last date for submission is 30th April 2026. Entrance test for Classes VI onwards will be conducted on 10th May 2026.',
    date: '2026-03-20',
    category: 'General',
    priority: 'Medium',
    audience: 'All',
  },
  {
    id: 'ANN006',
    title: 'Inter-House Sports Competition',
    content: 'The annual inter-house sports competition will be held from 8th to 10th April 2026. Events include athletics, cricket, basketball, badminton, and chess. Students selected for events must report to the sports ground by 7:30 AM. House captains to coordinate with PT teacher.',
    date: '2026-03-29',
    category: 'Event',
    priority: 'Medium',
    audience: 'Students',
  },
  {
    id: 'ANN007',
    title: 'Staff Professional Development Workshop',
    content: 'A two-day workshop on "NEP 2020 Implementation and Competency-Based Education" will be conducted on 12th and 13th April 2026 by the CBSE Resource Centre. All teaching staff must attend. Venue: School Conference Hall. Timing: 9:00 AM to 4:00 PM.',
    date: '2026-04-02',
    category: 'Academic',
    priority: 'High',
    audience: 'Teachers',
  },
  {
    id: 'ANN008',
    title: 'Fee Payment Reminder — January 2026',
    content: 'Parents are requested to deposit the January 2026 monthly fee by 10th January 2026. Late fee of Rs. 50 per day will be applicable after the due date. Payment can be made via online transfer, UPI, or at the school fee counter. Receipt must be submitted to the class teacher.',
    date: '2026-01-02',
    category: 'General',
    priority: 'High',
    audience: 'Parents',
  },
  {
    id: 'ANN009',
    title: 'Science Exhibition',
    content: 'The school is organizing a Science Exhibition on 18th April 2026. Students from Classes VI to XII can participate individually or in groups of 3. Project topics must be submitted to the Science department by 8th April. Best projects will represent the school at the district level.',
    date: '2026-03-27',
    category: 'Event',
    priority: 'Low',
    audience: 'Students',
  },
  {
    id: 'ANN010',
    title: 'School Bus Route Change Notice',
    content: 'Due to ongoing road construction near Chinhat Tiraha, Bus Route 3 (Indira Nagar - School) will be diverted via Shaheed Path from 5th April 2026. Pickup timings may vary by 5-10 minutes. Parents along this route are requested to ensure students are at the stop 10 minutes early.',
    date: '2026-04-03',
    category: 'General',
    priority: 'Medium',
    audience: 'Parents',
  },
];
