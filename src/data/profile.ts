export interface TimelineEntry {
  period: string;
  role: string;
  institution: string;
  details: string;
  status: 'verified' | 'candidate';
}

export interface AwardEntry {
  title: string;
  event: string;
  year: string;
  status: 'verified' | 'candidate';
}

export interface TeachingEntry {
  course: string;
  level: string;
  institution: string;
  role: string;
  status: 'verified' | 'candidate';
}

export interface GalleryPhoto {
  src: string;
  alt: string;
}

export interface GalleryEvent {
  id: string;
  title: string;
  location: string;
  year: string;
  caption: string;
  featured: boolean;
  photos: GalleryPhoto[];
}

export const PROFILE_DATA = {
  name: 'Pankaj Adhikary',
  orcid: '0000-0001-8429-3266',
  googleScholarUrl: 'https://scholar.google.com/citations?user=cm9IjhkAAAAJ&hl=en',
  githubHandle: '369pankaj',
  githubUrl: 'https://github.com/369pankaj',
  linkedinUrl: 'https://www.linkedin.com/in/pankaj-adhikary-591873189',
  twitterHandle: '@PankajAdhikary8',
  twitterUrl: 'https://twitter.com/PankajAdhikary8',
  academicEmail: 'cy22d506@iittp.ac.in',
  portrait: {
    src: '/images/portrait.webp',
    alt: 'Portrait photograph of Pankaj Adhikary, Computational Chemist at IIT Tirupati',
  },
  institution: 'Department of Chemistry, Indian Institute of Technology Tirupati',
  institutionalAddress: 'Yerpedu–Venkatagiri Road, Tirupati – 517619, Andhra Pradesh, India',
  advisor: {
    name: 'Dr. Rajib Biswas',
    group: 'Biswas Research Group, IIT Tirupati',
  },
  education: [
    {
      period: 'Aug 2022 – Present',
      role: 'Ph.D. Scholar (Prime Minister’s Research Fellow)',
      institution: 'Department of Chemistry, IIT Tirupati',
      details: 'Advisor: Dr. Rajib Biswas. Aqueous osmolyte solvation, theoretical vibrational spectroscopy, polarizable force fields, and MLIPs (ORCID PMRF term: 2022-08-01 to 2027-07-31).',
      status: 'verified',
    },
    {
      period: 'Jan 2022 – Jul 2022',
      role: 'Project Assistant',
      institution: 'Department of Chemistry, IIT Tirupati',
      details: 'Theoretical spectroscopic investigation of the microscopic origin of chaotropicity and kosmotropicity of osmolytes.',
      status: 'candidate',
    },
    {
      period: '2019 – 2021',
      role: 'M.Sc. in Nanoscience & Nanotechnology (Computational Nanoscience)',
      institution: 'S. N. Bose Innovation Centre, University of Kalyani',
      details: 'Thesis: Removal of Arsenic contamination from groundwater using CNT Nanochannel: a molecular dynamics study (M.Sc. Gold Medalist).',
      status: 'candidate',
    },
    {
      period: '2015 – 2018',
      role: 'B.Sc. (Mathematics Hons, Chemistry, Physics)',
      institution: 'Ramsaday College, University of Calcutta',
      details: 'Undergraduate foundation in mathematics, chemistry, and physics.',
      status: 'candidate',
    },
  ] satisfies TimelineEntry[],

  awards: [
    { title: 'Prime Minister’s Research Fellowship (PMRF)', event: 'Ministry of Education, Govt. of India / IIT Tirupati', year: '2022–2027', status: 'verified' },
    { title: 'DST-INSPIRE Fellowship', event: 'Department of Science & Technology', year: 'Fellowship Record', status: 'candidate' },
    { title: 'Best Poster Award', event: 'SMCB-2025, TIFR Hyderabad', year: '2025', status: 'candidate' },
    { title: 'Best Poster Award', event: 'SMCB-2024, IIT Tirupati', year: '2024', status: 'candidate' },
    { title: 'Best Poster Award', event: 'Tachyon Symposium, IIT Tirupati', year: '2024', status: 'candidate' },
    { title: 'ACS Best Poster Award', event: 'Theoretical Chemistry Symposium (TCS), IIT Madras', year: '2023', status: 'verified' },
  ] satisfies AwardEntry[],

  conferences: [
    {
      title: '7th International Conference on Molecular Simulation (ICMS 2026)',
      location: 'JN TATA Auditorium, IISc Bangalore · October 4–8, 2026',
      year: '2026',
      status: 'verified',
    },
    { title: 'Gordon Research Conference (GRC) on Chemistry & Physics of Liquids', location: 'USA', year: '2025', status: 'candidate' },
    { title: 'Indian Biophysical Society (IBS) 47th Meet', location: 'IIT Madras', year: '2025', status: 'candidate' },
    { title: 'Interdisciplinary Horizons of Physical Chemistry', location: 'Bose Institute, Kolkata', year: '2025', status: 'candidate' },
    { title: 'MWQC 2024', location: 'IIT Bombay', year: '2024', status: 'candidate' },
  ],

  teaching: [
    { course: 'CY5210: Computer Programming and Numerical Methods', level: 'PG', institution: 'IIT Tirupati', role: 'Departmental TA (with Dr. Rajib Biswas)', status: 'candidate' },
    { course: 'CY101L: Physical and Theoretical Chemistry', level: 'UG', institution: 'IIT Tirupati', role: 'Departmental TA (with Dr. Arun K. Manna & Dr. Rajib Biswas)', status: 'candidate' },
    { course: 'Chemical Kinetics I & II (Units IV & V)', level: 'UG', institution: 'Visvodaya Govt. Degree College, Venkatagiri', role: 'PMRF Teaching Assistant', status: 'candidate' },
    { course: 'Computational Nanoscience Lab II (NSP213) & Quantum Mechanics (NST101)', level: 'PG', institution: 'University of Kalyani', role: 'PMRF Teaching Assistant', status: 'candidate' },
    { course: 'Engineering Mathematics (XE-A) & General Aptitude (GA)', level: 'GATE', institution: 'Vision XE Classes', role: 'Instructor', status: 'candidate' },
  ] satisfies TeachingEntry[],

  skills: {
    languages: ['Python', 'Fortran', 'Bash', 'TypeScript'],
    simulation: ['GROMACS', 'CP2K', 'LAMMPS', 'OpenMM', 'Gaussian', 'PLUMED', 'ASE', 'Packmol'],
    analysisAndViz: ['VMD', 'OVITO', 'MDAnalysis', 'Matplotlib', 'xmgrace'],
    environments: ['Linux (HPC / Slurm)', 'Windows'],
  },

  galleryEvents: [
    {
      id: 'cosmos-group-2026',
      title: 'Group (COSMOS), Nov, 2026',
      location: 'COSMOS Research Group, IIT Tirupati · November 2026',
      year: '2026',
      caption: 'COSMOS Research Group (with Dr. Rajib Biswas), Department of Chemistry, IIT Tirupati, November 2026.',
      featured: true,
      photos: [
        { src: '/images/gallery/cosmos-group-2026-01.webp', alt: 'COSMOS Research Group with Dr. Rajib Biswas, IIT Tirupati, November 2026 (1/3)' },
        { src: '/images/gallery/cosmos-group-2026-02.webp', alt: 'COSMOS Research Group outside academic building, IIT Tirupati, November 2026 (2/3)' },
        { src: '/images/gallery/cosmos-group-2026-03.webp', alt: 'Pankaj Adhikary with Dr. Rajib Biswas (COSMOS Research Group), November 2026 (3/3)' },
      ],
    },
    {
      id: 'icms-2026',
      title: '7th International Conference on Molecular Simulation (ICMS 2026)',
      location: 'JN TATA Auditorium (IISc Bangalore) · October 4–8, 2026',
      year: '2026',
      caption: '7th International Conference on Molecular Simulation (ICMS 2026), held at JN TATA Auditorium, IISc Bangalore, October 4–8, 2026.',
      featured: true,
      photos: Array.from({ length: 8 }, (_, i) => ({
        src: `/images/gallery/icms-2026-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `7th International Conference on Molecular Simulation (ICMS 2026) at JN TATA Auditorium, IISc Bangalore (${i + 1}/8)`,
      })),
    },
    {
      id: 'smcb-2025',
      title: 'SMCB 2025, TIFR Hyderabad',
      location: 'TIFR Hyderabad',
      year: '2025',
      caption: 'Receiving the Best Poster Award from Prof. Biman Bagchi at SMCB 2025, TIFR Hyderabad.',
      featured: true,
      photos: [
        { src: '/images/gallery/smcb-2025-01.webp', alt: 'Pankaj Adhikary receiving Best Poster Award from Prof. Biman Bagchi at SMCB 2025, TIFR Hyderabad (1/3)' },
        { src: '/images/gallery/smcb-2025-02.webp', alt: 'SMCB 2025 award presentation and poster session at TIFR Hyderabad (2/3)' },
        { src: '/images/gallery/smcb-2025-03.webp', alt: 'SMCB 2025 conference moment at TIFR Hyderabad (3/3)' },
      ],
    },
    {
      id: 'vgdc-thermo-2025',
      title: 'Teaching Thermodynamics at VGDC',
      location: 'Visvodaya Govt. Degree College, Venkatagiri',
      year: '2025',
      caption: 'Teaching Thermodynamics to B.Sc. students at Visvodaya Government Degree College (2025).',
      featured: false,
      photos: [
        { src: '/images/gallery/vgdc-thermo-2025-01.webp', alt: 'Pankaj Adhikary teaching Thermodynamics to B.Sc. students at VGDC, 2025' },
      ],
    },
    {
      id: 'harvard-2025',
      title: 'Harvard University Visit',
      location: 'Cambridge, MA, USA',
      year: '2025',
      caption: 'Academic visit at Harvard University (2025).',
      featured: false,
      photos: Array.from({ length: 10 }, (_, i) => ({
        src: `/images/gallery/harvard-2025-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `Academic visit at Harvard University, 2025 (${i + 1}/10)`,
      })),
    },
    {
      id: 'harvard-art-museum-2025',
      title: 'Harvard Art Museum',
      location: 'Cambridge, MA, USA',
      year: '2025',
      caption: 'At the Harvard Art Museum (2025).',
      featured: false,
      photos: [
        { src: '/images/gallery/harvard-art-museum-2025-01.webp', alt: 'At Harvard Art Museum, 2025' },
      ],
    },
    {
      id: 'mit-2025',
      title: 'Massachusetts Institute of Technology (MIT)',
      location: 'Cambridge, MA, USA',
      year: '2025',
      caption: 'Academic visit at MIT (2025).',
      featured: false,
      photos: Array.from({ length: 10 }, (_, i) => ({
        src: `/images/gallery/mit-2025-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `Academic visit at Massachusetts Institute of Technology (MIT), 2025 (${i + 1}/10)`,
      })),
    },
    {
      id: 'grc-2025',
      title: 'GRC Chemistry & Physics of Liquids',
      location: 'Gordon Research Conference, USA',
      year: '2025',
      caption: 'Gordon Research Conference on Chemistry & Physics of Liquids (2025).',
      featured: false,
      photos: Array.from({ length: 3 }, (_, i) => ({
        src: `/images/gallery/grc-2025-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `Gordon Research Conference on Chemistry & Physics of Liquids, 2025 (${i + 1}/3)`,
      })),
    },
    {
      id: 'umass-boston-2025',
      title: 'UMass Boston Visit',
      location: 'Boston, MA, USA',
      year: '2025',
      caption: 'At UMass Boston (2025).',
      featured: false,
      photos: Array.from({ length: 7 }, (_, i) => ({
        src: `/images/gallery/umass-boston-2025-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `Academic visit at UMass Boston, 2025 (${i + 1}/7)`,
      })),
    },
    {
      id: 'bose-2025',
      title: 'Interdisciplinary Horizons of Physical Chemistry',
      location: 'Bose Institute, Kolkata',
      year: '2025',
      caption: 'Interdisciplinary Horizons of Physical Chemistry 2025 at Bose Institute, Kolkata.',
      featured: false,
      photos: [
        { src: '/images/gallery/bose-2025-01.webp', alt: 'Interdisciplinary Horizons of Physical Chemistry 2025 at Bose Institute' },
      ],
    },
    {
      id: 'ibs-2025',
      title: 'IBS 47th Meet 2025, IIT Madras',
      location: 'IIT Madras, Chennai',
      year: '2025',
      caption: 'At IBS 47th Meet 2025, IIT Madras — with Prof. Joan Emma Shea.',
      featured: false,
      photos: [
        { src: '/images/gallery/ibs-2025-01.webp', alt: 'With Prof. Joan Emma Shea at IBS 47th Meet 2025, IIT Madras' },
      ],
    },
    {
      id: 'smcb-2024',
      title: 'SMCB-2024, IIT Tirupati',
      location: 'IIT Tirupati',
      year: '2024',
      caption: 'Receiving Best Poster Award from Prof. K. N. Satyanarayana & Prof. Biman Bagchi at SMCB-2024, IIT Tirupati.',
      featured: false,
      photos: Array.from({ length: 7 }, (_, i) => ({
        src: `/images/gallery/smcb-2024-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `SMCB-2024 conference and Best Poster Award at IIT Tirupati (${i + 1}/7)`,
      })),
    },
    {
      id: 'vgdc-pmrf-2024',
      title: 'PMRF TA Duty, VGDC Venkatagiri',
      location: 'Visvodaya Govt. Degree College, Venkatagiri',
      year: '2024',
      caption: 'At Visvodaya Government Degree College during PMRF Teaching Assistantship duty.',
      featured: false,
      photos: [
        { src: '/images/gallery/vgdc-pmrf-2024-01.webp', alt: 'At Visvodaya Government Degree College for PMRF TA duty' },
      ],
    },
    {
      id: 'tachyon-2024',
      title: 'Tachyon Symposium 2024, IIT Tirupati',
      location: 'IIT Tirupati',
      year: '2024',
      caption: 'Receiving Best Poster Award from Prof. K. N. Satyanarayana (Director, IIT Tirupati) at Tachyon Symposium 2024.',
      featured: false,
      photos: [
        { src: '/images/gallery/tachyon-2024-01.webp', alt: 'Receiving Best Poster Award from Prof. K. N. Satyanarayana at Tachyon Symposium 2024, IITT (1/2)' },
        { src: '/images/gallery/tachyon-2024-02.webp', alt: 'Tachyon Symposium 2024 at IIT Tirupati (2/2)' },
      ],
    },
    {
      id: 'mwqc-2024',
      title: 'MWQC 2024, IIT Bombay',
      location: 'IIT Bombay, Mumbai',
      year: '2024',
      caption: 'At IIT Bombay for MWQC 2024.',
      featured: false,
      photos: [
        { src: '/images/gallery/mwqc-2024-01.webp', alt: 'At IIT Bombay, MWQC 2024 (1/2)' },
        { src: '/images/gallery/mwqc-2024-02.webp', alt: 'At IIT Bombay, MWQC 2024 (2/2)' },
      ],
    },
    {
      id: 'kalyani-2024',
      title: 'University of Kalyani, 2024',
      location: 'Kalyani, West Bengal',
      year: '2024',
      caption: 'At University of Kalyani (2024).',
      featured: false,
      photos: [
        { src: '/images/gallery/kalyani-2024-01.webp', alt: 'At University of Kalyani, 2024' },
      ],
    },
    {
      id: 'tcs-2023',
      title: 'Theoretical Chemistry Symposium (TCS) 2023',
      location: 'IIT Madras, Chennai',
      year: '2023',
      caption: 'Best Poster Awardees at Theoretical Chemistry Symposium 2023, IIT Madras.',
      featured: false,
      photos: Array.from({ length: 3 }, (_, i) => ({
        src: `/images/gallery/tcs-2023-${String(i + 1).padStart(2, '0')}.webp`,
        alt: `Best Poster Awardees at Theoretical Chemistry Symposium 2023, IIT Madras (${i + 1}/3)`,
      })),
    },
    {
      id: 'biswas-group-2023',
      title: 'Biswas Research Group, IIT Tirupati',
      location: 'IIT Tirupati',
      year: '2023',
      caption: 'Biswas Research Group, Department of Chemistry, IIT Tirupati (2023).',
      featured: false,
      photos: [
        { src: '/images/gallery/biswas-group-2023-01.webp', alt: 'Biswas Research Group at IIT Tirupati, 2023' },
      ],
    },
  ] satisfies GalleryEvent[],
};
