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

export interface GalleryEntry {
  id: string;
  title: string;
  year: string;
  caption: string;
  image: string;
  alt: string;
  featured: boolean;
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
    { title: 'Best Poster Award', event: 'Theoretical Chemistry Symposium (TCS), IIT Madras', year: '2023', status: 'candidate' },
  ] satisfies AwardEntry[],

  conferences: [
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

  galleryItems: [
    {
      id: 'smcb-2025',
      title: 'SMCB 2025, TIFR Hyderabad',
      year: '2025',
      caption: 'Receiving Best Poster Award from Prof. Biman Bagchi at SMCB 2025, TIFR Hyderabad.',
      image: '/images/gallery/smcb-2025.webp',
      alt: 'Pankaj Adhikary receiving the Best Poster Award at SMCB 2025, TIFR Hyderabad',
      featured: true,
    },
    {
      id: 'grc-2025',
      title: 'GRC Chemistry & Physics of Liquids',
      year: '2025',
      caption: 'Gordon Research Conference on Chemistry & Physics of Liquids (2025).',
      image: '/images/gallery/grc-2025.webp',
      alt: 'Gordon Research Conference on Chemistry and Physics of Liquids, 2025',
      featured: true,
    },
    {
      id: 'harvard-2025',
      title: 'Harvard University Visit',
      year: '2025',
      caption: 'Academic visit at Harvard University (2025).',
      image: '/images/gallery/harvard-2025.webp',
      alt: 'Harvard University campus visit, 2025',
      featured: false,
    },
    {
      id: 'mit-2025',
      title: 'Massachusetts Institute of Technology (MIT)',
      year: '2025',
      caption: 'Academic visit at MIT (2025).',
      image: '/images/gallery/mit-2025.webp',
      alt: 'Massachusetts Institute of Technology campus visit, 2025',
      featured: false,
    },
    {
      id: 'bose-2025',
      title: 'Bose Institute Symposium',
      year: '2025',
      caption: 'Interdisciplinary Horizons of Physical Chemistry, Bose Institute (2025).',
      image: '/images/gallery/bose-2025.webp',
      alt: 'Interdisciplinary Horizons of Physical Chemistry 2025 at Bose Institute',
      featured: false,
    },
    {
      id: 'ibs-2025',
      title: 'IBS 47th Meet, IIT Madras',
      year: '2025',
      caption: 'Indian Biophysical Society (IBS) 47th Meet, IIT Madras (2025).',
      image: '/images/gallery/ibs-2025.webp',
      alt: 'Indian Biophysical Society 47th Meet 2025 at IIT Madras',
      featured: false,
    },
    {
      id: 'smcb-2024',
      title: 'SMCB-2024, IIT Tirupati',
      year: '2024',
      caption: 'SMCB-2024 at IIT Tirupati (Best Poster Award).',
      image: '/images/gallery/smcb-2024.webp',
      alt: 'SMCB-2024 Best Poster Award ceremony at IIT Tirupati',
      featured: false,
    },
    {
      id: 'vgdc-2025',
      title: 'PMRF Teaching, VGDC Venkatagiri',
      year: '2025',
      caption: 'PMRF Teaching Assistantship at Visvodaya Government Degree College, Venkatagiri.',
      image: '/images/gallery/vgdc-2025.webp',
      alt: 'PMRF Teaching Assistantship at Visvodaya Government Degree College',
      featured: false,
    },
    {
      id: 'biswas-group-2023',
      title: 'Biswas Research Group, IIT Tirupati',
      year: '2023',
      caption: 'Biswas Research Group, Department of Chemistry, IIT Tirupati (2023).',
      image: '/images/gallery/biswas-group-2023.webp',
      alt: 'Biswas Research Group at IIT Tirupati, 2023',
      featured: true,
    },
  ] satisfies GalleryEntry[],
};
