export interface ServiceItem {
  number: string;
  name: string;
  description: string;
  highlights: string[];
}

export interface ProjectItem {
  number: string;
  title: string;
  category: string;
  summary: string;
  deliverables: string[];
  year: string;
  col1Images: [string, string];
  col2Image: string;
}

export interface AssistantModeConfig {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  placeholder: string;
  starters: string[];
}

export const SAGAR_PROFILE = {
  name: 'Sagar',
  email: 'ooysagar07@gmail.com',
  location: 'Ghaziabad, Uttar Pradesh, India',
  identity:
    'Commerce Student | AI Explorer | Digital Creator | Technology Enthusiast | Project Builder',
  tagline: "Learning. Building. Exploring what's next.",
  philosophy: "Don't just learn technology. Use it to create something meaningful.",
  aboutShort:
    'My name is Sagar. I am a B.Com student, computer operator, AI enthusiast, and digital creator from Ghaziabad, Uttar Pradesh, India—combining commerce knowledge with AI, web skills, and creativity to build useful digital work.',
  fullStory: [
    'I am currently pursuing my Bachelor of Commerce (B.Com, 2024–2027), alongside a Government-certified National Trade Certificate (NTC) in COPA and a CBSE Commerce background.',
    'With practical experience as a Computer Operator and Office Assistant, I work confidently with MS Excel, MS Word, data entry, digital record management, office documentation, report preparation, computerized accounting assistance, and office automation.',
    'I enjoy experimenting with AI tools, building websites, designing presentations, and converting ideas into real digital products like MasterCalc Pro, TrendForge AI, and NWN Official.',
  ],
  mindset: [
    'Learn something new.',
    'Build something useful.',
    'Improve every day.',
    'Create my own opportunities.',
  ],
  futureGoals: [
    'Becoming professionally skilled',
    'Building a strong portfolio',
    'Developing AI and technology projects',
    'Improving communication and English speaking',
    'Learning business analytics',
    'Pursuing an MBA in Business Analytics',
    'Finding good internships and job opportunities',
    'Developing freelance and digital service skills',
    'Creating useful AI-powered products',
    'Becoming financially independent',
    'Building my own identity in the digital and technology world',
  ],
};

export const HERO_PORTRAIT_URL =
  '/assets/aistudio/IMG_20261119_213757_817_62fedfdd.webp';

export const MARQUEE_IMAGES: string[] = [
  'https://motionsites.ai/assets/hero-space-voyage-preview-eECLH3Yc.gif',
  'https://motionsites.ai/assets/hero-codenest-preview-Cgppc2qV.gif',
  'https://motionsites.ai/assets/hero-vex-ventures-preview-BczMFIiw.gif',
  'https://motionsites.ai/assets/hero-stellar-ai-v2-preview-DjvxjG3C.gif',
  'https://motionsites.ai/assets/hero-asme-preview-B_nGDnTP.gif',
  'https://motionsites.ai/assets/hero-transform-data-preview-Cx5OU29N.gif',
  'https://motionsites.ai/assets/hero-vitara-preview-Cjz2QYyU.gif',
  'https://motionsites.ai/assets/hero-terra-preview-BFjrCr7T.gif',
  'https://motionsites.ai/assets/hero-skyelite-preview-DHaZIgUv.gif',
  'https://motionsites.ai/assets/hero-aethera-preview-DknSlcTa.gif',
  'https://motionsites.ai/assets/hero-designpro-preview-D8c5_een.gif',
  'https://motionsites.ai/assets/hero-stellar-ai-preview-D3HL6bw1.gif',
  'https://motionsites.ai/assets/hero-xportfolio-preview-D4A8maiC.gif',
  'https://motionsites.ai/assets/hero-orbit-web3-preview-BXt4OttD.gif',
  'https://motionsites.ai/assets/hero-nexora-preview-cx5HmUgo.gif',
  'https://motionsites.ai/assets/hero-evr-ventures-preview-DZxeVFEX.gif',
  'https://motionsites.ai/assets/hero-planet-orbit-preview-DWAP8Z1P.gif',
  'https://motionsites.ai/assets/hero-new-era-preview-CocuDUm9.gif',
  'https://motionsites.ai/assets/hero-wealth-preview-B70idl_u.gif',
  'https://motionsites.ai/assets/hero-luminex-preview-CxOP7ce6.gif',
  'https://motionsites.ai/assets/hero-celestia-preview-0yO3jXO8.gif',
];

export const ABOUT_DECORATIVE_IMAGES = {
  moon: 'https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png',
  p59: 'https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png',
  lego: 'https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png',
  group134:
    'https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png',
};

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    name: 'Technology & AI',
    description:
      'Exploring artificial intelligence tools, prompt engineering, AI-assisted development, website building, and automation to turn concepts into practical digital products.',
    highlights: [
      'Artificial Intelligence Tools',
      'AI Content Generation',
      'Prompt Engineering',
      'AI-Powered Application Ideas',
      'AI-Assisted Development',
      'Website Building',
      'Web Design',
      'Responsive Design',
      'Automation & Productivity Tools',
    ],
  },
  {
    number: '02',
    name: 'Office & Business',
    description:
      'Practical Computer Operator & Office Assistant background spanning spreadsheet workflows, digital documentation, report preparation, and computerized accounting.',
    highlights: [
      'MS Excel',
      'MS Word',
      'Data Entry',
      'Computer Operations',
      'Office Automation',
      'Digital Documentation',
      'Report Preparation',
      'Computerized Accounting',
      'Business-Related Tasks',
    ],
  },
  {
    number: '03',
    name: 'Digital & Creative',
    description:
      'Creating search-friendly content, blogs, Canva visuals, presentation decks, social media posts, and structured research for modern digital audiences.',
    highlights: [
      'Content Writing',
      'SEO',
      'Blogging',
      'Digital Marketing',
      'Canva Designing',
      'Presentation Design',
      'Social Media Content',
      'Website Customization',
      'Research & Information Organization',
    ],
  },
  {
    number: '04',
    name: 'Education & Experience',
    description:
      'Bachelor of Commerce (B.Com, pursuing 2024–2027) · National Trade Certificate (NTC) in COPA · CBSE Commerce background · Computer Operator / Office Assistant experience.',
    highlights: [
      'B.Com (2024–2027)',
      'NTC – COPA (Govt. of India)',
      'Office Automation through ICT',
      'CBSE Commerce',
      'Basketball U-19 Regional Competition (Nainital, 2019)',
    ],
  },
  {
    number: '05',
    name: 'Future Goals & Analytics',
    description:
      'Growing at the intersection of business, AI, and analytics—building useful products, freelancing skills, and preparing for an MBA in Business Analytics.',
    highlights: [
      'Business Analytics',
      'MBA in Business Analytics',
      'AI Product Building',
      'MIS & Operations',
      'Digital & Freelance Services',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    number: '01',
    title: 'MasterCalc Pro',
    category: 'AI Productivity App',
    year: '2026',
    summary:
      'An AI-powered calculator and productivity application featuring smart calculations, an integrated AI assistant, EMI calculations, unit conversion, voice input, and multiple useful everyday tools.',
    deliverables: [
      'Smart Calculations',
      'AI Assistant',
      'EMI & Unit Conversion',
      'Voice Input & UI',
    ],
    col1Images: [
      '/src/assets/images/creative_tech_detail_1795444757409.jpg',
      '/src/assets/images/trendforge_ai_visual_1795444757061.jpg',
    ],
    col2Image: '/src/assets/images/mastercalc_pro_visual_1795444757326.jpg',
  },
  {
    number: '02',
    title: 'TrendForge AI',
    category: 'AI & SEO Platform',
    year: '2026',
    summary:
      'An AI-powered SEO and content platform designed for trending topic discovery, SEO article generation, content optimization, and meta title/description creation.',
    deliverables: [
      'Trending Topic Discovery',
      'SEO Article Generation',
      'Content Optimization',
      'Meta Title & Description Creator',
    ],
    col1Images: [
      '/src/assets/images/mastercalc_pro_visual_1795444757326.jpg',
      '/src/assets/images/creative_tech_detail_1795444757409.jpg',
    ],
    col2Image: '/src/assets/images/trendforge_ai_visual_1795444757061.jpg',
  },
  {
    number: '03',
    title: 'NWN Official',
    category: 'Blogging · 2,000+ Views',
    year: '2025',
    summary:
      'A blogging and trending content platform focused on SEO, news, digital publishing, audience growth, content strategy, and Google Discover-friendly content—achieving over 2,000 views.',
    deliverables: [
      'Google Discover Strategy',
      'SEO & Headline Optimization',
      'Digital Publishing',
      '2,000+ Views',
    ],
    col1Images: [
      '/src/assets/images/trendforge_ai_visual_1795444757061.jpg',
      '/src/assets/images/creative_tech_detail_1795444757409.jpg',
    ],
    col2Image: '/src/assets/images/nwn_official_visual_1795444757475.jpg',
  },
];

export const ASSISTANT_MODES: AssistantModeConfig[] = [
  {
    id: 'content',
    code: 'A',
    label: 'Content Creation',
    subtitle: 'SEO articles, blogs, LinkedIn & Instagram posts, YouTube/Reels scripts, emails',
    placeholder:
      'Describe the article, blog post, Reels script, LinkedIn post, or email you want to create...',
    starters: [
      'Write a Google Discover-friendly blog post for NWN Official about top AI productivity tools for students in 2026.',
      'Write a crisp LinkedIn post sharing what I learned building MasterCalc Pro as a B.Com student.',
      'Create a 45-second Instagram Reels script with a strong hook on 3 Excel shortcuts every office assistant should know.',
    ],
  },
  {
    id: 'presentation',
    code: 'B',
    label: 'Presentations (PPT)',
    subtitle: 'Slide-by-slide decks, visual themes, chart ideas, and speaker notes',
    placeholder:
      'Enter your presentation topic, audience (e.g., B.Com seminar, startup pitch), and slide count...',
    starters: [
      'Create an 8-slide college seminar presentation on Business Analytics & AI in Modern Commerce with speaker notes.',
      'Design a 7-slide product pitch presentation for TrendForge AI covering problem, features, SEO workflow, and growth.',
      'Build a 6-slide presentation on Office Automation & Digital Record Management using MS Excel and AI.',
    ],
  },
  {
    id: 'research',
    code: 'C',
    label: 'Research & Study',
    subtitle: 'B.Com assignments, case studies, market analysis, study notes, exam prep',
    placeholder:
      'Ask for structured study notes, commerce concepts, market analysis, or case study breakdowns...',
    starters: [
      'Create clear exam-ready B.Com study notes on Cost Accounting vs. Management Accounting with examples.',
      'Break down the Indian fintech & personal finance app market for MasterCalc Pro (facts separated from opinions).',
      'Summarize key concepts of Financial Management for a B.Com assignment in simple bullet points.',
    ],
  },
  {
    id: 'design',
    code: 'D',
    label: 'Design & Creative',
    subtitle: 'Posters, thumbnails, logos, UI/UX layouts, infographics, AI image prompts',
    placeholder:
      'Describe the poster, YouTube thumbnail, UI layout, infographic, or AI image prompt you need...',
    starters: [
      'Design a layout blueprint and Canva copy for an Instagram carousel: 5 AI Tools Every Commerce Student Needs.',
      'Write 3 high-impact AI image generation prompts for a clean modern hero banner for TrendForge AI.',
      'Plan a high-CTR YouTube thumbnail concept (headline, colors, focal layout) for an Excel + AI tutorial.',
    ],
  },
  {
    id: 'development',
    code: 'E',
    label: 'Web & App Dev',
    subtitle: 'Websites, AI apps, feature planning, UI/UX flows, step-by-step code & debugging',
    placeholder:
      'Tell me what app, website feature, calculator tool, or code problem you want to plan or build...',
    starters: [
      'Plan a new GST & SIP Savings Calculator module for MasterCalc Pro with exact inputs, formulas, and UI layout.',
      'Outline the MVP features and database structure for a keyword-clustering tool inside TrendForge AI.',
      'Explain step by step how to connect a React form to an Express API endpoint cleanly.',
    ],
  },
  {
    id: 'business',
    code: 'F',
    label: 'Business & Career',
    subtitle: 'Freelancing services, client proposals, resumes, interview prep, startup ideas',
    placeholder:
      'Ask for a resume summary, internship application email, freelance proposal, or business plan...',
    starters: [
      'Draft a tailored resume summary and internship application email for a Computer Operator / MIS & Data Operations role.',
      'Create a realistic freelance service package I can offer small businesses (Excel, SEO content, website setup).',
      'Give me 8 likely interview questions and strong sample answers for an entry-level Business Operations / MIS role.',
    ],
  },
  {
    id: 'data',
    code: 'G',
    label: 'Data & Excel Ops',
    subtitle: 'Excel formulas, dashboards, data cleaning, MIS reports, accounting calculations',
    placeholder:
      'Describe your Excel sheet, formula problem, MIS report structure, or accounting calculation...',
    starters: [
      'Give me the exact MS Excel formulas to build an automated monthly expense & GST tracker dashboard.',
      'Create a clean MIS daily work & attendance report template structure for an office operations team.',
      'Show how to use XLOOKUP, SUMIFS, and IFERROR together to clean and reconcile invoice entries in Excel.',
    ],
  },
  {
    id: 'prompt_engineering',
    code: 'H',
    label: 'Prompt Engineering',
    subtitle: 'Detailed, ready-to-copy structured prompts tailored to your AI tool',
    placeholder:
      'Describe the goal for the prompt you want engineered (and choose your target AI tool above)...',
    starters: [
      'Engineer a detailed Google AI Studio prompt to build a B.Com Study Notes & Quiz Generator web app.',
      'Create a structured ChatGPT prompt to generate 30 days of high-retention SEO blog outlines for NWN Official.',
      'Write a Canva AI / image prompt specification to create minimalist dark-mode pitch deck graphics.',
    ],
  },
];
