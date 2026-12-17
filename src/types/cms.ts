export interface BrandConfig {
  name: string;
  logoLetter: string;
  logoImageUrl: string;
  ctaLabel: string;
  footerSummary: string;
  copyrightText: string;
  footerLocation: string;
}

export interface HeroBadge {
  id: string;
  label: string;
  tone: 'sky' | 'emerald' | 'blue' | 'amber';
}

export interface HeroConfig {
  greeting: string;
  firstName: string;
  lastName: string;
  roles: string[];
  bio: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  availabilityText: string;
  portraitImageUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  email: string;
  floatingBadges: HeroBadge[];
}

export interface AboutMetric {
  id: string;
  value: string;
  label: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface AboutConfig {
  kicker: string;
  headline: string;
  bio: string;
  metrics: AboutMetric[];
  name: string;
  email: string;
  location: string;
  availability: string;
  resumeSummary: string;
  experiences: ResumeExperience[];
  education: ResumeEducation[];
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  iconKey: 'web' | 'frontend' | 'backend' | 'database';
  deliverables: string[];
  timeline: string;
  stack: string[];
}

export interface SkillBar {
  id: string;
  name: string;
  percentage: number;
  category: string;
}

export interface TechTile {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps';
  experience: string;
  accentColor: string;
  shortMark: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Full-Stack' | 'Frontend' | 'Backend';
  year: string;
  client: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  stack: string[];
  previewVariant: 'analytics' | 'ecommerce' | 'kanban' | 'gateway' | 'wallet' | 'docs';
  thumbnailImageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
}

export interface PostItem {
  id: string;
  title: string;
  category: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  initials: string;
  avatarHue: string;
  avatarImageUrl: string;
}

export interface ContactConfig {
  kicker: string;
  headline: string;
  description: string;
  email: string;
  phone: string;
  location: string;
  responseTime: string;
  projectTypes: string[];
  budgetRanges: string[];
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt: string;
}

export interface SiteContent {
  brand: BrandConfig;
  hero: HeroConfig;
  about: AboutConfig;
  servicesSection: {
    kicker: string;
    heading: string;
    items: ServiceItem[];
  };
  skillsSection: {
    kicker: string;
    heading: string;
    bars: SkillBar[];
    techStack: TechTile[];
  };
  projectsSection: {
    kicker: string;
    heading: string;
    items: ProjectItem[];
  };
  postsSection: {
    kicker: string;
    heading: string;
    items: PostItem[];
  };
  testimonialsSection: {
    kicker: string;
    heading: string;
    items: TestimonialItem[];
  };
  contact: ContactConfig;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: 'DEVFUSION',
    logoLetter: 'D',
    logoImageUrl: '',
    ctaLabel: "Let's Talk",
    footerSummary:
      'Building digital solutions that drive measurable product results and dependable user experiences.',
    copyrightText: '© 2026 Zahid Hasan. All rights reserved.',
    footerLocation: 'San Francisco, CA',
  },
  hero: {
    greeting: "Hello, I'm",
    firstName: 'Zahid',
    lastName: 'Hasan',
    roles: [
      'Full-Stack Developer',
      'MERN & Next.js Architect',
      'UI Systems Engineer',
      'Cloud API Specialist',
    ],
    bio: 'I build exceptional digital experiences with modern web technologies. Focused on clean architecture, resilient APIs, and turning complex product ideas into fast, dependable software.',
    primaryCtaLabel: 'Hire Me',
    secondaryCtaLabel: 'View My Work',
    availabilityText: 'Available for freelance and select full-stack engagements',
    portraitImageUrl: '',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
    websiteUrl: 'https://x.com',
    email: 'zahid.hasan@email.com',
    floatingBadges: [
      { id: 'badge-1', label: 'React.js', tone: 'sky' },
      { id: 'badge-2', label: 'Node.js', tone: 'emerald' },
      { id: 'badge-3', label: 'TypeScript', tone: 'blue' },
      { id: 'badge-4', label: 'MongoDB', tone: 'amber' },
    ],
  },
  about: {
    kicker: 'About Me',
    headline: 'Building Digital Solutions That Make a Difference',
    bio: 'I am a Full-Stack Developer with over 6 years of experience designing and shipping web applications that are fast, maintainable, and intuitive. I specialize in JavaScript and TypeScript across the MERN stack, Next.js, and PostgreSQL, turning complex product requirements into reliable software.',
    metrics: [
      { id: 'm1', value: '6+', label: 'Years Experience' },
      { id: 'm2', value: '40+', label: 'Projects Completed' },
      { id: 'm3', value: '25+', label: 'Happy Clients' },
      { id: 'm4', value: '100%', label: 'Client Satisfaction' },
    ],
    name: 'Zahid Hasan',
    email: 'zahid.hasan@email.com',
    location: 'San Francisco, CA',
    availability: 'Available for Freelance',
    resumeSummary:
      'Full-Stack Developer with 6+ years of experience building scalable web applications across React, Next.js, TypeScript, Node.js, PostgreSQL, and MongoDB.',
    experiences: [
      {
        id: 'exp-1',
        role: 'Senior Full-Stack Engineer',
        company: 'Independent Consulting',
        period: '2022 to Present',
        description:
          'Partnered with startups and growth-stage teams to ship production Next.js storefronts, analytics workspaces, and distributed webhook gateways.',
      },
      {
        id: 'exp-2',
        role: 'Full-Stack Software Engineer',
        company: 'CloudScale Labs',
        period: '2020 to 2022',
        description:
          'Built accessible React component libraries and Node.js REST APIs backed by PostgreSQL and Redis.',
      },
    ],
    education: [
      {
        id: 'edu-1',
        degree: 'B.S. in Computer Science',
        institution: 'University of California',
        period: '2016 to 2020',
      },
    ],
  },
  servicesSection: {
    kicker: 'What I Do',
    heading: 'My Services',
    items: [
      {
        id: 'web-dev',
        title: 'Web Development',
        shortDescription:
          'Custom web applications built with modern technologies and proven engineering practices.',
        iconKey: 'web',
        deliverables: [
          'End-to-end architecture and responsive web builds',
          'Core Web Vitals optimization and semantic SEO setup',
          'Automated CI/CD deployment pipelines and monitoring',
        ],
        timeline: '3 to 8 weeks',
        stack: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL'],
      },
      {
        id: 'frontend-dev',
        title: 'Frontend Development',
        shortDescription:
          'Responsive and interactive user interfaces with React, Next.js, and Tailwind CSS.',
        iconKey: 'frontend',
        deliverables: [
          'Accessible component libraries and design system tokens',
          'Smooth micro-interactions and state management',
          'Cross-browser testing and mobile viewport refinement',
        ],
        timeline: '2 to 5 weeks',
        stack: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'],
      },
      {
        id: 'backend-dev',
        title: 'Backend Development',
        shortDescription:
          'RESTful APIs and server-side applications with Node.js, Express, and databases.',
        iconKey: 'backend',
        deliverables: [
          'Secure authentication, RBAC, and rate-limited APIs',
          'Payment webhooks, background job queues, and caching',
          'Comprehensive OpenAPI documentation and integration tests',
        ],
        timeline: '2 to 6 weeks',
        stack: ['Node.js', 'Express', 'GraphQL', 'Docker'],
      },
      {
        id: 'database-design',
        title: 'Database Design',
        shortDescription:
          'Database architecture and query optimization for high-performance applications.',
        iconKey: 'database',
        deliverables: [
          'Normalized relational schemas and document modeling',
          'Index tuning, query profiling, and zero-downtime migrations',
          'Automated backup policies and read-replica scaling',
        ],
        timeline: '1 to 3 weeks',
        stack: ['PostgreSQL', 'MongoDB', 'Firebase', 'Redis'],
      },
    ],
  },
  skillsSection: {
    kicker: 'My Expertise',
    heading: 'Skills & Technologies',
    bars: [
      { id: 'sb-1', name: 'JavaScript / TypeScript', percentage: 95, category: 'Core' },
      { id: 'sb-2', name: 'React / Next.js', percentage: 92, category: 'Frontend' },
      { id: 'sb-3', name: 'Node.js / Express', percentage: 90, category: 'Backend' },
      { id: 'sb-4', name: 'MongoDB / SQL', percentage: 85, category: 'Database' },
      { id: 'sb-5', name: 'HTML / CSS / Tailwind', percentage: 95, category: 'Frontend' },
      { id: 'sb-6', name: 'AWS / Cloud Services', percentage: 80, category: 'DevOps' },
    ],
    techStack: [
      { id: 'react', name: 'React', category: 'Frontend', experience: '6 yrs', accentColor: '#38BDF8', shortMark: 'Re' },
      { id: 'nextjs', name: 'Next.js', category: 'Frontend', experience: '5 yrs', accentColor: '#E2E8F0', shortMark: 'NX' },
      { id: 'nodejs', name: 'Node.js', category: 'Backend', experience: '6 yrs', accentColor: '#4ADE80', shortMark: 'Nd' },
      { id: 'typescript', name: 'TypeScript', category: 'Frontend', experience: '5 yrs', accentColor: '#3B82F6', shortMark: 'TS' },
      { id: 'javascript', name: 'JavaScript', category: 'Frontend', experience: '6 yrs', accentColor: '#FACC15', shortMark: 'JS' },
      { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', experience: '4 yrs', accentColor: '#22D3EE', shortMark: 'TW' },
      { id: 'mongodb', name: 'MongoDB', category: 'Database', experience: '5 yrs', accentColor: '#22C55E', shortMark: 'Mg' },
      { id: 'postgresql', name: 'PostgreSQL', category: 'Database', experience: '4 yrs', accentColor: '#60A5FA', shortMark: 'PG' },
      { id: 'git', name: 'Git', category: 'DevOps', experience: '6 yrs', accentColor: '#F97316', shortMark: 'Gt' },
      { id: 'docker', name: 'Docker', category: 'DevOps', experience: '4 yrs', accentColor: '#38BDF8', shortMark: 'Dk' },
      { id: 'aws', name: 'AWS', category: 'DevOps', experience: '4 yrs', accentColor: '#F59E0B', shortMark: 'AWS' },
      { id: 'firebase', name: 'Firebase', category: 'Database', experience: '4 yrs', accentColor: '#FBBF24', shortMark: 'Fb' },
      { id: 'graphql', name: 'GraphQL', category: 'Backend', experience: '3 yrs', accentColor: '#EC4899', shortMark: 'GQ' },
      { id: 'redux', name: 'Redux', category: 'Frontend', experience: '5 yrs', accentColor: '#A855F7', shortMark: 'Rx' },
      { id: 'jest', name: 'Jest', category: 'DevOps', experience: '4 yrs', accentColor: '#FB7185', shortMark: 'Js' },
    ],
  },
  projectsSection: {
    kicker: 'Featured Projects',
    heading: 'Some of My Recent Work',
    items: [
      {
        id: 'analytics-dashboard',
        title: 'Analytics Dashboard',
        category: 'Frontend',
        year: '2026',
        client: 'PulseMetrics Inc.',
        summary:
          'Real-time SaaS revenue, retention, and funnel telemetry workspace built for high-frequency product teams.',
        challenge:
          'Product managers struggled with slow, multi-tab spreadsheets that delayed weekly cohort reviews by hours.',
        solution:
          'Engineered a virtualized chart grid with memoized time-series aggregations, instant date-range comparisons, and keyboard-first filtering.',
        outcome: 'Cut reporting time by 68% across 140+ daily active analysts with sub-50ms chart interactions.',
        stack: ['React', 'TypeScript', 'Recharts', 'Tailwind CSS'],
        previewVariant: 'analytics',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: true,
      },
      {
        id: 'ecommerce-platform',
        title: 'E-Commerce Platform',
        category: 'Full-Stack',
        year: '2025',
        client: 'Northline Goods',
        summary:
          'High-converting direct-to-consumer storefront featuring instant inventory filtering, cart persistence, and Stripe checkout.',
        challenge:
          'Legacy monolithic checkout pages caused a 42% mobile drop-off during seasonal apparel drops.',
        solution:
          'Rebuilt the storefront on Next.js server rendering with optimistic cart updates, edge-cached product catalogs, and streamlined one-page checkout.',
        outcome: 'Lifted mobile checkout conversion by 31% within the first 60 days after launch.',
        stack: ['Next.js', 'Node.js', 'MongoDB', 'Stripe'],
        previewVariant: 'ecommerce',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: true,
      },
      {
        id: 'task-management-app',
        title: 'Task Management App',
        category: 'Full-Stack',
        year: '2025',
        client: 'RelayFlow Studio',
        summary:
          'Collaborative sprint planner and issue board supporting real-time updates, milestone tracking, and role-based permissions.',
        challenge:
          'Distributed engineering squads lacked unified sprint visibility across design handoffs and QA checklists.',
        solution:
          'Built a low-latency workspace with optimistic board columns, keyboard shortcuts, and real-time document synchronization.',
        outcome: 'Adopted by 18 product teams, reducing weekly standup status overhead by 35%.',
        stack: ['React', 'Firebase', 'Tailwind CSS', 'Redux'],
        previewVariant: 'kanban',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: true,
      },
      {
        id: 'cloud-api-gateway',
        title: 'Cloud API Gateway',
        category: 'Backend',
        year: '2025',
        client: 'Vanguard Logistics',
        summary:
          'Distributed API aggregation layer handling partner webhooks, token rotation, and structured audit logging.',
        challenge:
          'Third-party shipping webhooks were dropping spikes during peak holiday freight routing.',
        solution:
          'Designed an Express and Redis worker pipeline with exponential backoff retries, idempotency keys, and dead-letter recovery.',
        outcome: 'Achieved 99.98% webhook delivery reliability across 2.4M monthly events.',
        stack: ['Node.js', 'Express', 'PostgreSQL', 'Docker'],
        previewVariant: 'gateway',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: false,
      },
      {
        id: 'fintech-wallet-portal',
        title: 'Fintech Wallet Portal',
        category: 'Full-Stack',
        year: '2024',
        client: 'ClearLedger Financial',
        summary:
          'Multi-currency treasury portal with automated invoice reconciliation, approval workflows, and CSV ledger exports.',
        challenge:
          'Finance leads needed deterministic audit trails and instant balance breakdowns across 6 currencies.',
        solution:
          'Implemented strict double-entry PostgreSQL transactions paired with a responsive React table workspace.',
        outcome: 'Reduced month-end reconciliation cycles from 5 days to under 4 hours.',
        stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'AWS'],
        previewVariant: 'wallet',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: false,
      },
      {
        id: 'developer-docs-engine',
        title: 'Developer Docs Engine',
        category: 'Frontend',
        year: '2024',
        client: 'StackBridge SDK',
        summary:
          'Interactive API documentation portal with live endpoint sandboxes, versioned schema explorers, and instant search.',
        challenge:
          'External developers took too long to complete their first authenticated API call.',
        solution:
          'Created an interactive request builder with copyable cURL, TypeScript, and Python snippets right beside endpoint schemas.',
        outcome: 'Cut average developer onboarding time from 45 minutes to 11 minutes.',
        stack: ['React', 'TypeScript', 'GraphQL', 'Tailwind CSS'],
        previewVariant: 'docs',
        thumbnailImageUrl: '',
        liveUrl: 'https://github.com',
        repoUrl: 'https://github.com',
        featured: false,
      },
    ],
  },
  postsSection: {
    kicker: 'Engineering Notes',
    heading: 'Recent Posts & Insights',
    items: [
      {
        id: 'post-react-perf',
        title: 'Designing Zero-Latency Analytics Workspaces in React 19',
        category: 'Frontend Architecture',
        publishedAt: 'November 2026',
        readTime: '5 min read',
        excerpt:
          'How memoized time-series aggregations and virtualized tables keep high-density SaaS dashboards responsive under heavy live telemetry.',
        content:
          'When teams review multi-quarter cohort metrics, even a 200ms lag on filter switches breaks analytical flow.\n\nBy separating raw event ingestion from pre-indexed aggregation buckets and rendering only visible viewport slices, we reduced frame drops to zero across 50,000+ rows.\n\nKey practices include avoiding inline object churn inside chart series props, pinning tabular numerals to prevent horizontal layout jitter, and keeping filter state local until committed.',
        coverImageUrl: '',
        published: true,
      },
      {
        id: 'post-webhook-pipelines',
        title: 'Idempotent Webhook Pipelines with Node.js and PostgreSQL',
        category: 'Backend Systems',
        publishedAt: 'October 2026',
        readTime: '6 min read',
        excerpt:
          'Practical patterns for deduplicating partner webhooks, handling transient downstream outages, and building clean dead-letter inspection.',
        content:
          'Payment and logistics webhooks rarely arrive in strict order. Treating every incoming request as potentially duplicated is the simplest way to prevent double-processing.\n\nPersisting a unique idempotency key inside the same database transaction as the state transition guarantees atomic consistency without brittle distributed locks.',
        coverImageUrl: '',
        published: true,
      },
      {
        id: 'post-tailwind-tokens',
        title: 'Scaling Dark-Mode Design Tokens Without CSS Specificity Wars',
        category: 'UI Engineering',
        publishedAt: 'September 2026',
        readTime: '4 min read',
        excerpt:
          'Structuring semantic surface elevation, hairline border contrast, and WCAG-verified accent budgets in Tailwind CSS v4.',
        content:
          'Dark interfaces look muddy when every nested box introduces another translucent background or shadow.\n\nLimiting elevation to one crisp surface step above the canvas, relying on subtle hairline dividers, and reserving high-saturation amber accents strictly for primary interactive affordances keeps interfaces calm and scannable.',
        coverImageUrl: '',
        published: true,
      },
    ],
  },
  testimonialsSection: {
    kicker: 'Testimonials',
    heading: 'What Clients Say',
    items: [
      {
        id: 'sarah-johnson',
        name: 'Sarah Johnson',
        role: 'CEO',
        company: 'TechStart Inc.',
        quote:
          'Zahid delivered an exceptional web application that exceeded our expectations. His attention to detail and technical expertise are outstanding.',
        rating: 5,
        initials: 'SJ',
        avatarHue: 'from-amber-500/30 to-orange-600/20',
        avatarImageUrl: '',
      },
      {
        id: 'michael-chen',
        name: 'Michael Chen',
        role: 'CTO',
        company: 'InnovateLab',
        quote:
          'Working with Zahid was a fantastic experience. He is professional, communicates clearly, and ships reliable, maintainable code right on schedule.',
        rating: 5,
        initials: 'MC',
        avatarHue: 'from-sky-500/30 to-blue-600/20',
        avatarImageUrl: '',
      },
      {
        id: 'emily-rodriguez',
        name: 'Emily Rodriguez',
        role: 'Product Manager',
        company: 'GrowthCo',
        quote:
          'Zahid transformed our product concept into a fast, intuitive platform. His problem-solving instincts and clean architecture elevated the whole release.',
        rating: 5,
        initials: 'ER',
        avatarHue: 'from-emerald-500/30 to-teal-600/20',
        avatarImageUrl: '',
      },
      {
        id: 'david-park',
        name: 'David Park',
        role: 'VP of Engineering',
        company: 'Northline Goods',
        quote:
          'Our checkout conversion climbed immediately after Zahid rebuilt the storefront. Every technical tradeoff was documented and measured cleanly.',
        rating: 5,
        initials: 'DP',
        avatarHue: 'from-indigo-500/30 to-violet-600/20',
        avatarImageUrl: '',
      },
      {
        id: 'claire-bennett',
        name: 'Claire Bennett',
        role: 'Head of Product',
        company: 'PulseMetrics Inc.',
        quote:
          'Rare combination of sharp UI craft and deep backend knowledge. Zahid shipped our analytics overhaul ahead of our quarterly board review.',
        rating: 5,
        initials: 'CB',
        avatarHue: 'from-rose-500/30 to-orange-600/20',
        avatarImageUrl: '',
      },
      {
        id: 'marcus-wright',
        name: 'Marcus Wright',
        role: 'Founder',
        company: 'ClearLedger Financial',
        quote:
          'Having Zahid architect our PostgreSQL ledger and client dashboard gave our compliance team complete confidence from day one.',
        rating: 5,
        initials: 'MW',
        avatarHue: 'from-amber-400/30 to-yellow-600/20',
        avatarImageUrl: '',
      },
    ],
  },
  contact: {
    kicker: 'Get In Touch',
    headline: "Let's Build Something Amazing Together",
    description:
      'Have a project in mind? Share a few details about your goals and timeline, and I will follow up with concrete next steps.',
    email: 'zahid.hasan@email.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    responseTime: 'Within 24 hours',
    projectTypes: [
      'Web Development',
      'Frontend Development',
      'Backend Development',
      'Database Design',
    ],
    budgetRanges: [
      '$2,500 to $5,000',
      '$5,000 to $12,000',
      '$12,000 to $25,000',
      '$25,000+',
    ],
  },
};
