import type { AdminSchool, AdminSchoolFilters, AdminSubject, AdminSubjectFilters, AdminUpsertSubjectInput } from '../model/types';

const mockSchools: AdminSchool[] = [
  {
    id: 'school-hcmus',
    code: 'HCMUS',
    name: 'VNUHCM - University of Science',
    shortName: 'HCMUS',
    type: 'university',
    city: 'Ho Chi Minh City',
    district: 'District 5',
    address: '227 Nguyen Van Cu, District 5, Ho Chi Minh City',
    website: 'https://www.hcmus.edu.vn',
    description: 'Science-focused member university of VNUHCM, commonly known as Dai hoc Khoa hoc Tu nhien.',
    status: 'active',
    subjectCount: 4,
    updatedAt: '2026-05-24T09:20:00.000Z'
  },
  {
    id: 'school-uit',
    code: 'UIT',
    name: 'VNUHCM - University of Information Technology',
    shortName: 'UIT',
    type: 'university',
    city: 'Ho Chi Minh City',
    district: 'Thu Duc City',
    address: 'Quarter 6, Linh Trung Ward, Thu Duc City, Ho Chi Minh City',
    website: 'https://en.uit.edu.vn',
    description: 'VNUHCM member university specializing in information technology and computer science.',
    status: 'active',
    subjectCount: 4,
    updatedAt: '2026-05-23T15:30:00.000Z'
  },
  {
    id: 'school-ussh',
    code: 'USSH',
    name: 'VNUHCM - University of Social Sciences and Humanities',
    shortName: 'USSH',
    type: 'university',
    city: 'Ho Chi Minh City',
    district: 'District 1',
    address: '10-12 Dinh Tien Hoang, District 1, Ho Chi Minh City',
    website: 'https://hcmussh.edu.vn',
    description: 'VNUHCM member university for social sciences, humanities, communication and international studies.',
    status: 'active',
    subjectCount: 4,
    updatedAt: '2026-05-22T11:00:00.000Z'
  },
  {
    id: 'school-hcmut',
    code: 'HCMUT',
    name: 'VNUHCM - Ho Chi Minh City University of Technology',
    shortName: 'Bach Khoa',
    type: 'university',
    city: 'Ho Chi Minh City',
    district: 'District 10',
    address: '268 Ly Thuong Kiet, District 10, Ho Chi Minh City',
    website: 'https://www.hcmut.edu.vn',
    description: 'Engineering and technology university of VNUHCM, widely known as Bach Khoa TP.HCM.',
    status: 'active',
    subjectCount: 4,
    updatedAt: '2026-05-21T08:10:00.000Z'
  },
  {
    id: 'school-hcmute',
    code: 'HCM-UTE',
    name: 'Ho Chi Minh City University of Technology and Engineering',
    shortName: 'HCM-UTE',
    type: 'university',
    city: 'Ho Chi Minh City',
    district: 'Thu Duc City',
    address: '1 Vo Van Ngan, Thu Duc City, Ho Chi Minh City',
    website: 'https://hcmute.edu.vn',
    description: 'Formerly Ho Chi Minh City University of Technology and Education, focused on applied engineering education.',
    status: 'active',
    subjectCount: 4,
    updatedAt: '2026-05-20T10:40:00.000Z'
  }
];

let mockSubjects: AdminSubject[] = [
  {
    id: 'sub-hcmus-csc10001',
    schoolId: 'school-hcmus',
    code: 'CSC10001',
    name: 'Introduction to Programming',
    courseCode: 'CSC10001',
    credits: 4,
    gradeScale: '10',
    description: 'Programming fundamentals, control flow, arrays, functions and basic problem solving.',
    status: 'active',
    updatedAt: '2026-05-24T09:20:00.000Z'
  },
  {
    id: 'sub-hcmus-mth00051',
    schoolId: 'school-hcmus',
    code: 'MTH00051',
    name: 'Calculus A1',
    courseCode: 'MTH00051',
    credits: 4,
    gradeScale: '10',
    description: 'Limits, derivatives, integrals and mathematical foundations for science programs.',
    status: 'active',
    updatedAt: '2026-05-19T10:00:00.000Z'
  },
  {
    id: 'sub-hcmus-phy00001',
    schoolId: 'school-hcmus',
    code: 'PHY00001',
    name: 'General Physics',
    courseCode: 'PHY00001',
    credits: 3,
    gradeScale: '10',
    description: 'Mechanics, thermodynamics and introductory laboratory practice.',
    status: 'draft',
    updatedAt: '2026-05-17T14:35:00.000Z'
  },
  {
    id: 'sub-hcmus-bio101',
    schoolId: 'school-hcmus',
    code: 'BIO101',
    name: 'Cell Biology',
    courseCode: 'BIO101',
    credits: 3,
    gradeScale: '4.0',
    description: 'Cell structure, molecular mechanisms and laboratory observation methods.',
    status: 'active',
    updatedAt: '2026-05-15T09:10:00.000Z'
  },
  {
    id: 'sub-uit-it001',
    schoolId: 'school-uit',
    code: 'IT001',
    name: 'Introduction to Programming',
    courseCode: 'IT001',
    credits: 4,
    gradeScale: '10',
    description: 'Programming logic, C/C++ syntax, functions, arrays and basic data handling.',
    status: 'active',
    updatedAt: '2026-05-23T15:30:00.000Z'
  },
  {
    id: 'sub-uit-it004',
    schoolId: 'school-uit',
    code: 'IT004',
    name: 'Database Systems',
    courseCode: 'IT004',
    credits: 4,
    gradeScale: '10',
    description: 'Relational modeling, SQL, normalization and transaction fundamentals.',
    status: 'active',
    updatedAt: '2026-05-19T10:00:00.000Z'
  },
  {
    id: 'sub-uit-cs106',
    schoolId: 'school-uit',
    code: 'CS106',
    name: 'Artificial Intelligence',
    courseCode: 'CS106',
    credits: 3,
    gradeScale: '4.0',
    description: 'Search, reasoning, machine learning overview and AI application patterns.',
    status: 'draft',
    updatedAt: '2026-05-17T14:35:00.000Z'
  },
  {
    id: 'sub-uit-nt101',
    schoolId: 'school-uit',
    code: 'NT101',
    name: 'Computer Networks',
    courseCode: 'NT101',
    credits: 3,
    gradeScale: '10',
    description: 'Network models, IP addressing, routing basics and service protocols.',
    status: 'active',
    updatedAt: '2026-05-12T08:40:00.000Z'
  },
  {
    id: 'sub-ussh-ir101',
    schoolId: 'school-ussh',
    code: 'IR101',
    name: 'Introduction to International Relations',
    courseCode: 'IR101',
    credits: 3,
    gradeScale: '10',
    description: 'Concepts, actors and institutions in international relations.',
    status: 'active',
    updatedAt: '2026-05-22T11:00:00.000Z'
  },
  {
    id: 'sub-ussh-jou101',
    schoolId: 'school-ussh',
    code: 'JOU101',
    name: 'News Writing',
    courseCode: 'JOU101',
    credits: 3,
    gradeScale: 'letter',
    description: 'Reporting principles, headline writing, interview structure and newsroom workflow.',
    status: 'active',
    updatedAt: '2026-05-16T09:15:00.000Z'
  },
  {
    id: 'sub-ussh-soc101',
    schoolId: 'school-ussh',
    code: 'SOC101',
    name: 'General Sociology',
    courseCode: 'SOC101',
    credits: 3,
    gradeScale: '10',
    description: 'Foundations of sociological theory, social structure and research thinking.',
    status: 'active',
    updatedAt: '2026-05-15T08:45:00.000Z'
  },
  {
    id: 'sub-ussh-psy101',
    schoolId: 'school-ussh',
    code: 'PSY101',
    name: 'General Psychology',
    courseCode: 'PSY101',
    credits: 3,
    gradeScale: '10',
    description: 'Core concepts in cognition, behavior, development and social psychology.',
    status: 'inactive',
    updatedAt: '2026-05-12T08:30:00.000Z'
  },
  {
    id: 'sub-hcmut-co1005',
    schoolId: 'school-hcmut',
    code: 'CO1005',
    name: 'Data Structures and Algorithms',
    courseCode: 'CO1005',
    credits: 4,
    gradeScale: '10',
    description: 'Arrays, linked lists, trees, graphs, sorting, searching and complexity analysis.',
    status: 'active',
    updatedAt: '2026-05-21T08:10:00.000Z'
  },
  {
    id: 'sub-hcmut-ee2010',
    schoolId: 'school-hcmut',
    code: 'EE2010',
    name: 'Circuit Theory',
    courseCode: 'EE2010',
    credits: 3,
    gradeScale: '10',
    description: 'Circuit elements, Kirchhoff laws, transient analysis and frequency response.',
    status: 'active',
    updatedAt: '2026-05-18T10:30:00.000Z'
  },
  {
    id: 'sub-hcmut-me2030',
    schoolId: 'school-hcmut',
    code: 'ME2030',
    name: 'Engineering Mechanics',
    courseCode: 'ME2030',
    credits: 3,
    gradeScale: '4.0',
    description: 'Statics, force systems, equilibrium and structural analysis basics.',
    status: 'active',
    updatedAt: '2026-05-14T08:20:00.000Z'
  },
  {
    id: 'sub-hcmut-ch1010',
    schoolId: 'school-hcmut',
    code: 'CH1010',
    name: 'General Chemistry',
    courseCode: 'CH1010',
    credits: 3,
    gradeScale: '10',
    description: 'Atomic structure, chemical bonds, reactions and laboratory safety.',
    status: 'draft',
    updatedAt: '2026-05-11T13:00:00.000Z'
  },
  {
    id: 'sub-hcmute-pro101',
    schoolId: 'school-hcmute',
    code: 'PRO101',
    name: 'Programming Techniques',
    courseCode: 'PRO101',
    credits: 3,
    gradeScale: '10',
    description: 'Applied programming practice for engineering students.',
    status: 'active',
    updatedAt: '2026-05-20T10:40:00.000Z'
  },
  {
    id: 'sub-hcmute-aut201',
    schoolId: 'school-hcmute',
    code: 'AUT201',
    name: 'Automotive Electrical Systems',
    courseCode: 'AUT201',
    credits: 3,
    gradeScale: '10',
    description: 'Electrical circuits, sensors and diagnostic methods in automotive engineering.',
    status: 'active',
    updatedAt: '2026-05-17T10:10:00.000Z'
  },
  {
    id: 'sub-hcmute-mec202',
    schoolId: 'school-hcmute',
    code: 'MEC202',
    name: 'Manufacturing Processes',
    courseCode: 'MEC202',
    credits: 3,
    gradeScale: '4.0',
    description: 'Machining, forming, casting, welding and production planning fundamentals.',
    status: 'active',
    updatedAt: '2026-05-15T09:00:00.000Z'
  },
  {
    id: 'sub-hcmute-edu101',
    schoolId: 'school-hcmute',
    code: 'EDU101',
    name: 'Engineering Pedagogy',
    courseCode: 'EDU101',
    credits: 2,
    gradeScale: 'letter',
    description: 'Teaching methods, technical training design and classroom assessment.',
    status: 'draft',
    updatedAt: '2026-05-13T08:00:00.000Z'
  }
];

const wait = async () => new Promise((resolve) => window.setTimeout(resolve, 250));

const matches = (value: string, keyword?: string) => !keyword || value.toLowerCase().includes(keyword.toLowerCase());

const refreshSubjectCounts = () => {
  mockSchools.forEach((school) => {
    school.subjectCount = mockSubjects.filter((subject) => subject.schoolId === school.id).length;
  });
};

export const adminSchoolsApi = {
  listSchools: async (filters?: AdminSchoolFilters): Promise<AdminSchool[]> => {
    await wait();
    refreshSubjectCounts();

    const search = filters?.search?.trim();
    return mockSchools.filter((school) => {
      const searchable = `${school.code} ${school.shortName} ${school.name} ${school.city} ${school.district} ${school.address}`;
      const typeMatched = !filters?.type || filters.type === 'all' || school.type === filters.type;
      const statusMatched = !filters?.status || filters.status === 'all' || school.status === filters.status;
      const cityMatched = !filters?.city || filters.city === 'all' || school.city === filters.city;

      return matches(searchable, search) && typeMatched && statusMatched && cityMatched;
    });
  },

  getSchool: async (schoolId: string): Promise<AdminSchool | null> => {
    await wait();
    refreshSubjectCounts();

    return mockSchools.find((school) => school.id === schoolId) ?? null;
  },

  listSubjects: async (schoolId: string, filters?: AdminSubjectFilters): Promise<AdminSubject[]> => {
    await wait();

    const search = filters?.search?.trim();
    return mockSubjects.filter((subject) => {
      const searchable = `${subject.code} ${subject.name} ${subject.courseCode} ${subject.description}`;
      const statusMatched = !filters?.status || filters.status === 'all' || subject.status === filters.status;
      const gradeScaleMatched = !filters?.gradeScale || filters.gradeScale === 'all' || subject.gradeScale === filters.gradeScale;

      return subject.schoolId === schoolId && matches(searchable, search) && statusMatched && gradeScaleMatched;
    });
  },

  upsertSubject: async (input: AdminUpsertSubjectInput): Promise<AdminSubject> => {
    await wait();

    const updatedAt = new Date().toISOString();
    const normalizedSubject: AdminSubject = {
      ...input,
      id: input.id ?? `sub-${input.schoolId}-${Date.now()}`,
      code: input.code.trim(),
      name: input.name.trim(),
      courseCode: input.courseCode.trim(),
      description: input.description.trim(),
      updatedAt
    };

    if (input.id) {
      mockSubjects = mockSubjects.map((subject) => (subject.id === input.id ? normalizedSubject : subject));
    } else {
      mockSubjects = [normalizedSubject, ...mockSubjects];
    }

    refreshSubjectCounts();
    return normalizedSubject;
  },

  deleteSubject: async (subjectId: string): Promise<void> => {
    await wait();

    mockSubjects = mockSubjects.filter((subject) => subject.id !== subjectId);
    refreshSubjectCounts();
  }
};
