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

export const PROFILE_DATA = {
  name: 'Pankaj Adhikary',
  orcid: '0000-0001-8429-3266',
  googleScholarUrl: 'https://scholar.google.com/citations?user=cm9IjhkAAAAJ&hl=en',
  githubHandle: '369pankaj',
  githubUrl: 'https://github.com/369pankaj',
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

  galleryPlaceholders: [
    { id: 'grc-2025', title: 'GRC Chemistry & Physics of Liquids (2025)', caption: 'Conference participation (EXIF-stripped photograph forthcoming).' },
    { id: 'smcb-2025', title: 'SMCB-2025, TIFR Hyderabad', caption: 'Symposium on Modeling Chemical and Biological Systems (photograph forthcoming).' },
    { id: 'iitt-campus', title: 'Biswas Research Group, IIT Tirupati', caption: 'Department of Chemistry, IIT Tirupati (group photograph forthcoming).' },
  ],
};
