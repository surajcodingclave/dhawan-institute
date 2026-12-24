export interface WebsiteStat {
  value: string;
  label: string;
}

export interface WebsiteFacility {
  title: string;
  desc: string;
  image: string;
  icon: 'Monitor' | 'FlaskConical' | 'BookOpen' | 'Trophy' | 'GraduationCap' | 'Theater';
}

export interface WebsiteNews {
  id: string;
  date: string;
  tag: string;
  title: string;
  desc: string;
  image: string;
}

export interface WebsiteTestimonial {
  id: string;
  name: string;
  role: string;
  text: string;
}

export interface WebsiteGalleryItem {
  id: string;
  src: string;
  alt: string;
}

export interface WebsiteContent {
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroDescription: string;
  establishedYear: string;
  principalName: string;
  principalTitle: string;
  aboutTitle: string;
  aboutP1: string;
  aboutP2: string;
  mission: string;
  admissionsCtaTitle: string;
  admissionsCtaBody: string;
  stats: WebsiteStat[];
  facilities: WebsiteFacility[];
  news: WebsiteNews[];
  testimonials: WebsiteTestimonial[];
  gallery: WebsiteGalleryItem[];
  academicSections: string[];
}

export const defaultWebsiteContent: WebsiteContent = {
  heroBadge: 'IIT-JEE Preparation | Results That Matter',
  heroTitle: 'Dhawan',
  heroHighlight: 'Institute',
  heroSubtitle: 'Prepare Smart. Perform Better. Reach IIT.',
  heroDescription:
    'A focused IIT-JEE coaching institute helping aspirants build strong concepts, disciplined study habits, and the confidence to achieve their engineering goals.',
  establishedYear: '2010',
  principalName: 'Dhawan Institute Faculty',
  principalTitle: 'Academic Director, Dhawan Institute',
  aboutTitle: 'Focused Coaching for IIT-JEE Aspirants',
  aboutP1:
    'Dhawan Institute provides structured preparation for JEE Main and JEE Advanced through concept-led classroom teaching, regular practice, and individual academic guidance.',
  aboutP2:
    'Our experienced faculty, carefully designed study material, doubt-solving support, and performance analysis help every aspirant stay on track throughout the preparation journey.',
  mission:
    'To make high-quality IIT-JEE preparation accessible through clear teaching, consistent practice, personal mentoring, and measurable progress.',
  admissionsCtaTitle: 'Admissions Open for JEE Batches',
  admissionsCtaBody:
    'Join Dhawan Institute for JEE Main and JEE Advanced preparation. Enquire now about our classroom batches, test series, and scholarship opportunities.',
  stats: [
    { value: '1000+', label: 'JEE Aspirants' },
    { value: '25+', label: 'Expert Faculty' },
    { value: '15+', label: 'Years of Mentoring' },
    { value: '98%', label: 'Test Participation' },
  ],
  facilities: [
    { icon: 'Monitor', title: 'Digital Classrooms', desc: 'Interactive lessons and visual problem solving for Physics, Chemistry, and Mathematics.', image: '/images/campus/smart-classroom.png' },
    { icon: 'FlaskConical', title: 'Concept Labs', desc: 'Practical demonstrations that turn difficult JEE concepts into clear understanding.', image: '/images/campus/science-lab.png' },
    { icon: 'BookOpen', title: 'Study Material', desc: 'Curated modules, previous-year questions, revision sheets, and problem sets.', image: '/images/campus/library.png' },
    { icon: 'Trophy', title: 'Test Series', desc: 'Regular JEE-pattern tests with detailed analysis, ranking, and improvement plans.', image: '/images/events/sports-day.png' },
    { icon: 'GraduationCap', title: 'Doubt Support', desc: 'Dedicated doubt-solving sessions and faculty guidance for every aspirant.', image: '/images/campus/computer-lab.png' },
    { icon: 'Theater', title: 'Seminars & Mentoring', desc: 'Strategy sessions, counselling, and goal-based mentoring throughout the course.', image: '/images/campus/auditorium.png' },
  ],
  news: [
    {
      id: 'NWS001',
      date: 'Mar 20, 2026',
      tag: 'Achievement',
      title: 'Students Excel in National Science Olympiad',
      desc: '15 students from our school qualified for the national round of the Science Olympiad, bringing pride to the institution.',
      image: '/images/events/science-exhibition.png',
    },
    {
      id: 'NWS002',
      date: 'Mar 15, 2026',
      tag: 'Event',
      title: 'Annual Sports Day Celebrations',
      desc: 'The Annual Sports Day was celebrated with great enthusiasm, featuring inter-house competitions and cultural performances.',
      image: '/images/events/sports-day.png',
    },
    {
      id: 'NWS003',
      date: 'Mar 10, 2026',
      tag: 'Admissions',
      title: 'Admissions Open for Session 2025-26',
      desc: 'Applications are now being accepted for Nursery to Class IX. Limited seats available. Apply before the deadline.',
      image: '/images/campus/reception.png',
    },
  ],
  testimonials: [
    {
      id: 'TST001',
      name: 'Meera Kapoor',
      role: 'Parent',
      text: "Delhi Public Academy has been instrumental in shaping my child's future. The teachers are dedicated, and the facilities are world-class.",
    },
    {
      id: 'TST002',
      name: 'Rahul Singh',
      role: 'Alumni, Batch 2022',
      text: 'My years at DPA gave me a strong foundation. The emphasis on holistic development prepared me well for engineering at IIT.',
    },
    {
      id: 'TST003',
      name: 'Dr. Sunita Agarwal',
      role: 'Parent',
      text: "The school's focus on academics and extracurriculars creates a balanced environment. I am truly impressed with the management.",
    },
  ],
  gallery: [
    { id: 'GAL001', src: '/images/campus/smart-classroom.png', alt: 'Smart Classroom' },
    { id: 'GAL002', src: '/images/campus/science-lab.png', alt: 'Science Lab' },
    { id: 'GAL003', src: '/images/campus/computer-lab.png', alt: 'Computer Lab' },
    { id: 'GAL004', src: '/images/campus/library.png', alt: 'Library' },
    { id: 'GAL005', src: '/images/events/annual-day.png', alt: 'Annual Day' },
    { id: 'GAL006', src: '/images/events/sports-day.png', alt: 'Sports Day' },
    { id: 'GAL007', src: '/images/campus/auditorium.png', alt: 'Auditorium' },
    { id: 'GAL008', src: '/images/events/science-exhibition.png', alt: 'Science Exhibition' },
  ],
  academicSections: [
    'Pre-Primary (Nursery - KG)',
    'Primary (Class I - V)',
    'Middle School (Class VI - VIII)',
    'Secondary (Class IX - X)',
    'Senior Secondary - Science',
    'Senior Secondary - Commerce',
  ],
};
