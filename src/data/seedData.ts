import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Challenge,
  Innovation,
  KnowledgeResource,
  Milestone,
  Program,
} from '../types/ethioinnovate';

export const HERO_BANNER_IMAGE = '/src/assets/images/ethioinnovate_hero_banner_1795779713250.jpg';

export const SEED_CHALLENGES: Challenge[] = [
  {
    id: 'ch_solar_irrigation_2026',
    title: 'Low-Cost Solar Drip Irrigation Telemetry for Smallholder Highland Farms',
    organizationName: 'Ministry of Agriculture & Agricultural Transformation Institute',
    ownerId: 'seed_org_moa',
    category: 'Agriculture and Food Security',
    region: 'Oromia',
    problemDescription:
      'Smallholder farmers across Ethiopian highland terraces face irregular rainfall and high diesel pumping costs, reducing dry-season teff and horticultural yields by up to 40%. We seek rugged, repairable solar irrigation controllers with localized soil-moisture telemetry.',
    backgroundContext:
      'Over 70% of smallholder plots lack grid power. Existing imported drip kits lack automated scheduling tuned to clay-loam highland soils and require foreign spare parts.',
    expectedOutcomes:
      'Deployable controller reducing water usage by 35%, operable offline with local maintenance documentation in Amharic and Afaan Oromo.',
    requiredSkills: 'Embedded IoT, Solar DC Power Electronics, Precision Agronomy, Weatherproof Enclosure Design',
    eligibility: 'Open to Ethiopian university teams, TVET workshops, startups, and independent hardware inventors.',
    availableSupport: 'Field testing plots in Bishoftu & Hawassa, 450,000 ETB prototyping grant, lab testing referral.',
    evaluationCriteria: 'Water efficiency gain, local repairability, unit cost under 14,000 ETB, durability in dust and rain.',
    deadline: '2027-03-30',
    status: 'open',
    approvalStatus: 'approved',
    programId: 'prog_national_agritech_2026',
    submissionCount: 2,
    createdAt: '2026-10-12',
    updatedAt: '2026-11-10',
  },
  {
    id: 'ch_maternal_triage_2026',
    title: 'Offline-First Maternal Screening & Portable Diagnostic Toolkit for Rural Health Posts',
    organizationName: 'Ministry of Health — Digital Health Directorate',
    ownerId: 'seed_org_moh',
    category: 'Health and Healthcare Technology',
    region: 'Amhara',
    problemDescription:
      'Rural health extension posts often lack continuous electricity and specialist ultrasound access, delaying early detection of high-risk pregnancies and gestational hypertension.',
    backgroundContext:
      'While mobile coverage is expanding, primary health posts need diagnostic workflows that operate seamlessly offline, charge from 12V clinic solar banks, and sync referrals to district hospitals.',
    expectedOutcomes:
      'Integrated diagnostic kit with automated risk-flagging checklist, solar battery autonomy of 48 hours, and HL7/FHIR-compatible referral summary.',
    requiredSkills: 'Biomedical Engineering, Offline-First Mobile Software, Low-Power Sensors, Clinical UX',
    eligibility: 'Universities, biomedical researchers, health-tech teams, and independent engineers.',
    availableSupport: 'Clinical pilot validation at 4 regional health centers, regulatory guidance, mentorship.',
    evaluationCriteria: 'Clinical accuracy, battery autonomy, ease of use for health extension workers, safety compliance.',
    deadline: '2027-04-15',
    status: 'open',
    approvalStatus: 'approved',
    programId: 'prog_national_health_2026',
    submissionCount: 1,
    createdAt: '2026-10-18',
    updatedAt: '2026-11-12',
  },
  {
    id: 'ch_rift_water_telemetry_2026',
    title: 'Community Water Kiosk Fluoride Filtration & Real-Time Flow Telemetry',
    organizationName: 'Rift Valley Water & Sanitation Consortium',
    ownerId: 'seed_org_water',
    category: 'Water and Sanitation',
    region: 'Sidama',
    problemDescription:
      'Rural water kiosks in the Ethiopian Rift Valley experience elevated fluoride levels and undetected pump mechanical failures that leave communities without safe drinking water for weeks.',
    backgroundContext:
      'Manual water quality sampling occurs quarterly. Automated turbidity, fluoride proxy, and pump-uptime alerts can transform regional maintenance response times.',
    expectedOutcomes:
      'Modular inline filtration + GSM/LoRa uptime monitor capable of alerting woreda maintenance technicians within 2 hours of anomaly.',
    requiredSkills: 'Chemical/Environmental Engineering, IoT Telemetry, Civil Water Systems, Solar Power',
    eligibility: 'Open to all innovators, research institutes, and TVET fabrication teams.',
    availableSupport: 'Pilot installation at 6 Rift Valley community water points and laboratory water-assay access.',
    evaluationCriteria: 'Fluoride reduction effectiveness, sensor calibration stability, low operating cost.',
    deadline: '2027-02-28',
    status: 'open',
    approvalStatus: 'approved',
    programId: 'prog_climate_resilience_2026',
    submissionCount: 1,
    createdAt: '2026-10-25',
    updatedAt: '2026-11-14',
  },
  {
    id: 'ch_microhydro_agro_2026',
    title: 'Modular Micro-Hydro & Biogas Hybrid Energy Units for Rural Agro-Processing',
    organizationName: 'Ethiopian Energy Authority & ASTU Research Center',
    ownerId: 'seed_org_energy',
    category: 'Energy and Renewable Technology',
    region: 'South Ethiopia',
    problemDescription:
      'Off-grid coffee washing stations and grain mills rely on expensive imported diesel generators. We need locally fabricated micro-hydro and agricultural-waste biogas hybrid units rated 5–15 kW.',
    backgroundContext:
      'Highland streams and coffee husk biomass are abundant in southern and southwestern Ethiopia, offering untapped decentralized clean energy capacity.',
    expectedOutcomes:
      'Fabrication blueprints and working prototype achieving >72% turbine efficiency with automated load balancing.',
    requiredSkills: 'Mechanical Fabrication, Power Electronics, Fluid Dynamics, Biogas Process Control',
    eligibility: 'Engineering universities, TVET polytechnics, industrial workshops, and independent inventors.',
    availableSupport: 'CNC fabrication access, dynamometer testing, and pilot deployment at 2 cooperative mills.',
    evaluationCriteria: 'Locally sourced bill of materials, efficiency under variable flow, operator safety.',
    deadline: '2027-05-01',
    status: 'open',
    approvalStatus: 'approved',
    programId: 'prog_climate_resilience_2026',
    submissionCount: 1,
    createdAt: '2026-11-01',
    updatedAt: '2026-11-16',
  },
];

export const SEED_INNOVATIONS: Innovation[] = [
  {
    id: 'inn_solardrop_irrigation',
    title: 'SolarDrop Highland Drip Controller & Soil Telemetry Node',
    executiveSummary:
      'A weatherproof, solar-powered drip irrigation controller paired with wireless capacitive soil-moisture probes engineered for Ethiopian highland terraces.',
    problemAddressed:
      'Smallholder farmers lose up to 40% of dry-season crop yield due to manual flood irrigation waste and unpredictable pump scheduling.',
    proposedSolution:
      'SolarDrop measures root-zone moisture every 15 minutes and actuates low-voltage DC solenoid valves only when crop thresholds drop, saving 38% water and eliminating diesel costs.',
    technicalExplanation:
      'Built on an ultra-low-power ESP32-S3 controller with sub-GHz LoRa soil nodes, 20W monocrystalline solar panel, LiFePO4 battery bank, and an Amharic/Afaan Oromo OLED menu.',
    category: 'Agriculture and Food Security',
    submissionType: 'Hardware Invention',
    stage: 'Implemented',
    developmentPhase: 8,
    potentialImpact:
      'Adopted across 42 smallholder plots in East Shewa, increasing off-season vegetable income by 52% per household.',
    requiredResources: 'Injection-molded UV housing tooling and regional cooperative distribution partnerships.',
    teamInfo: 'Led by Mekonnen Tadesse (Haramaya University Agricultural Engineering) & Tigist Bekele (Embedded Systems).',
    authorId: 'seed_inn_1',
    authorName: 'Mekonnen Tadesse',
    institution: 'Haramaya University Agritech Lab',
    region: 'Oromia',
    challengeId: 'ch_solar_irrigation_2026',
    challengeTitle: 'Low-Cost Solar Drip Irrigation Telemetry for Smallholder Highland Farms',
    demoUrl: 'https://ethioinnovate.et/demos/solardrop',
    imageUrl: '/src/assets/images/innovation_agritech_solar_1795779711357.jpg',
    ipDeclaration: true,
    status: 'implemented',
    assignedEvaluatorIds: [],
    beneficiariesReached: 1840,
    createdAt: '2026-09-10',
    updatedAt: '2026-11-18',
  },
  {
    id: 'inn_tiletcare_maternal',
    title: 'TenaScan Portable Maternal Ultrasound & Offline Triage Kit',
    executiveSummary:
      'Ruggedized solar-rechargeable maternal diagnostic case pairing a USB handheld probe with an offline Ethiopian clinical triage tablet.',
    problemAddressed:
      'Rural health posts lack affordable prenatal imaging and reliable connectivity to identify obstructed labor risks early.',
    proposedSolution:
      'Bundles a low-power point-of-care ultrasound transducer with guided midwife checklists in Amharic, Tigrigna, and Afaan Oromo, syncing compressed referral packets over 2G/3G when available.',
    technicalExplanation:
      'Pelican-grade field enclosure with 48-hour LiFePO4 UPS, quantized on-device gestational biometric estimation helper, and encrypted local SQLite store.',
    category: 'Health and Healthcare Technology',
    submissionType: 'Working Prototype',
    stage: 'Pilot Testing',
    developmentPhase: 6,
    potentialImpact:
      'Pilot-tested across 6 rural health posts in West Gojjam, screening 640 expectant mothers with 19 early high-risk referrals.',
    requiredResources: 'EFDA medical device certification support and 20 pilot units for regional expansion.',
    teamInfo: 'Dr. Selamawit Girma (Biomedical Engineer, Jimma University) & Dawit Alemu (Software Architect).',
    authorId: 'seed_inn_2',
    authorName: 'Dr. Selamawit Girma',
    institution: 'Jimma University Biomedical Innovation Hub',
    region: 'Amhara',
    challengeId: 'ch_maternal_triage_2026',
    challengeTitle: 'Offline-First Maternal Screening & Portable Diagnostic Toolkit for Rural Health Posts',
    demoUrl: 'https://ethioinnovate.et/demos/tenascan',
    imageUrl: '/src/assets/images/innovation_healthtech_diagnostic_1795779713377.jpg',
    ipDeclaration: true,
    status: 'in_development',
    assignedEvaluatorIds: [],
    beneficiariesReached: 640,
    createdAt: '2026-09-22',
    updatedAt: '2026-11-19',
  },
  {
    id: 'inn_abay_microhydro',
    title: 'AbayFlow Modular Micro-Hydro & Biogas Metering Assembly',
    executiveSummary:
      'Locally cast aluminum Pelton micro-hydro turbine paired with an automated biogas flow-metering and load controller for rural agro-processing.',
    problemAddressed:
      'Rural coffee cooperatives spend over 60% of processing margins on diesel fuel and struggle with spare-part lead times.',
    proposedSolution:
      'Precision-machined modular generator assembly built using domestic workshop tooling, paired with a digital biogas flow regulator for hybrid off-grid power.',
    technicalExplanation:
      '7.5 kW permanent-magnet synchronous alternator, CNC-balanced impeller, and microcontroller PID flow valve with real-time LCD diagnostics.',
    category: 'Energy and Renewable Technology',
    submissionType: 'Engineering Solution',
    stage: 'Prototype',
    developmentPhase: 5,
    potentialImpact:
      'Bench-validated at 76% hydraulic-to-electrical efficiency; projected to power 3 cooperative hullers cleanly.',
    requiredResources: 'Field stream site civil works and cooperative pilot financing.',
    teamInfo: 'Adama Science and Technology University (ASTU) Renewable Machinery Group.',
    authorId: 'seed_inn_3',
    authorName: 'Eng. Bereket Yohannes',
    institution: 'Adama Science and Technology University',
    region: 'Oromia',
    challengeId: 'ch_microhydro_agro_2026',
    challengeTitle: 'Modular Micro-Hydro & Biogas Hybrid Energy Units for Rural Agro-Processing',
    demoUrl: 'https://ethioinnovate.et/demos/abayflow',
    imageUrl: '/src/assets/images/innovation_clean_energy_1795779713906.jpg',
    ipDeclaration: true,
    status: 'selected',
    assignedEvaluatorIds: [],
    beneficiariesReached: 320,
    createdAt: '2026-10-04',
    updatedAt: '2026-11-20',
  },
  {
    id: 'inn_riftpure_water',
    title: 'RiftPure Bone-Char Defluoridation & Solar Kiosk Telemetry Station',
    executiveSummary:
      'Compact stainless-steel inline water filtration column with continuous optical turbidity and pump-uptime GSM telemetry for Rift Valley water points.',
    problemAddressed:
      'Excessive geogenic fluoride and unmonitored pump downtime expose rural households to dental/skeletal fluorosis and unsafe surface water.',
    proposedSolution:
      'Combines regenerable locally produced media cartridges with solar-powered ultrasonic flow and turbidity sensors that dispatch SMS maintenance alerts.',
    technicalExplanation:
      '316L stainless cartridge housing, optical NTU sensor, industrial ultrasonic flowmeter, and dual 30W solar telemetry box.',
    category: 'Water and Sanitation',
    submissionType: 'Working Prototype',
    stage: 'Implemented',
    developmentPhase: 8,
    potentialImpact:
      'Deployed at 4 rural water kiosks in Sidama & Hawassa Zuria, serving over 3,400 residents daily with fluoride below 1.2 mg/L.',
    requiredResources: 'Regional Water Bureau scaling contract and cartridge regeneration center.',
    teamInfo: 'Hawassa University Water Engineering & Sidama Youth Tech Collective.',
    authorId: 'seed_inn_4',
    authorName: 'Hanna Woldeyes',
    institution: 'Hawassa University Water Lab',
    region: 'Sidama',
    challengeId: 'ch_rift_water_telemetry_2026',
    challengeTitle: 'Community Water Kiosk Fluoride Filtration & Real-Time Flow Telemetry',
    demoUrl: 'https://ethioinnovate.et/demos/riftpure',
    imageUrl: '/src/assets/images/innovation_civic_water_1795779714281.jpg',
    ipDeclaration: true,
    status: 'implemented',
    assignedEvaluatorIds: [],
    beneficiariesReached: 3420,
    createdAt: '2026-08-29',
    updatedAt: '2026-11-21',
  },
  {
    id: 'inn_geez_speech_lms',
    title: 'FidelBridge Multilingual Offline STEM Learning & Voice Tutor',
    executiveSummary:
      'Lightweight multilingual digital learning platform supporting Amharic, Afaan Oromo, and Tigrigna STEM lessons on low-cost school tablets without internet.',
    problemAddressed:
      'Secondary students outside urban centers lack interactive laboratory simulations and mother-tongue STEM study tools.',
    proposedSolution:
      'Packages interactive physics/chemistry simulations and localized audio explanations onto a local school Wi-Fi Raspberry Pi server.',
    technicalExplanation:
      'Progressive Web App cached locally with quantized speech synthesis and automated teacher progress analytics.',
    category: 'Education and Digital Learning',
    submissionType: 'Software Application',
    stage: 'Pilot Testing',
    developmentPhase: 6,
    potentialImpact:
      'Used by 1,250 students across 5 secondary schools in Addis Ababa and Bahir Dar.',
    requiredResources: 'Ministry of Education curriculum alignment review and school hardware kits.',
    teamInfo: 'Addis Ababa Institute of Technology (AAiT) EdTech Lab.',
    authorId: 'seed_inn_5',
    authorName: 'Yonas Kebede',
    institution: 'Addis Ababa Institute of Technology',
    region: 'Addis Ababa',
    challengeId: '',
    challengeTitle: '',
    demoUrl: 'https://ethioinnovate.et/demos/fidelbridge',
    imageUrl: '',
    ipDeclaration: true,
    status: 'under_evaluation',
    assignedEvaluatorIds: [],
    beneficiariesReached: 1250,
    createdAt: '2026-10-15',
    updatedAt: '2026-11-22',
  },
];

export const SEED_PROGRAMS: Program[] = [
  {
    id: 'prog_national_agritech_2026',
    title: 'National Agritech & Food Systems Challenge 2026–2027',
    programType: 'Sector-Specific Innovation Initiative',
    organizer: 'Ministry of Innovation & Technology · Ministry of Agriculture',
    description:
      'A nationwide problem-driven challenge mobilizing university researchers, TVET workshops, and independent inventors to deploy resilient agricultural hardware and post-harvest technologies.',
    eligibility: 'Open to Ethiopian citizens, university research groups, TVET centers, and local startups.',
    timeline: 'October 2026 — June 2027',
    stages: '1. Challenge Publication → 2. Proposal & Prototype Review → 3. Bishoftu Field Trials → 4. Cooperative Rollout',
    status: 'active',
    createdAt: '2026-10-01',
  },
  {
    id: 'prog_national_health_2026',
    title: 'Primary Healthcare & Rural Diagnostics Development Program',
    programType: 'Technology Development Program',
    organizer: 'Ministry of Health · Ethiopian Public Health Institute',
    description:
      'Structured validation pathway connecting biomedical engineers and digital health teams with regional health centers for clinical testing and regulatory readiness.',
    eligibility: 'Biomedical teams, researchers, and digital health developers.',
    timeline: 'November 2026 — August 2027',
    stages: '1. Clinical Problem Brief → 2. Technical Evaluation → 3. Lab Validation → 4. Regional Health Post Pilot',
    status: 'active',
    createdAt: '2026-10-15',
  },
  {
    id: 'prog_climate_resilience_2026',
    title: 'University & TVET Climate Resilience Innovation Program',
    programType: 'University & Youth Innovation Challenge',
    organizer: 'EthioInnovate · Higher Education & TVET Research Linkage Network',
    description:
      'Bridging academic research laboratories and technical vocational institutes with real municipal water, sanitation, and off-grid renewable energy bottlenecks.',
    eligibility: 'University students, faculty researchers, TVET innovators, and community engineering collectives.',
    timeline: 'September 2026 — May 2027',
    stages: '1. Problem Discovery → 2. Workshop Prototyping → 3. Partner Matching → 4. Municipal Implementation',
    status: 'active',
    createdAt: '2026-09-20',
  },
];

export const SEED_MILESTONES: Milestone[] = [
  {
    id: 'ms_solardrop_1',
    innovationId: 'inn_solardrop_irrigation',
    authorId: 'seed_inn_1',
    partnerId: 'seed_partner_ati',
    partnerName: 'Agricultural Transformation Institute (ATI)',
    stageIndex: 8,
    stageLabel: 'Implementation',
    progressSummary:
      'Completed 42-farm dry-season deployment in East Shewa. Average irrigation water savings measured at 38.4% compared to neighboring control plots.',
    testingOutcome: 'Zero controller failures across 140 days of field operation; local cooperative technicians trained on sensor calibration.',
    evidenceUrl: 'https://ethioinnovate.et/reports/solardrop-east-shewa',
    beneficiariesReported: 1840,
    implementationStatus: 'deployed',
    isPublic: true,
    createdAt: '2026-11-05',
    updatedAt: '2026-11-18',
  },
  {
    id: 'ms_riftpure_1',
    innovationId: 'inn_riftpure_water',
    authorId: 'seed_inn_4',
    partnerId: 'seed_partner_water',
    partnerName: 'Sidama Regional Water Bureau',
    stageIndex: 8,
    stageLabel: 'Implementation',
    progressSummary:
      'Four Rift Valley kiosks equipped with inline defluoridation columns and solar GSM telemetry. Mean downtime reduced from 11 days to 6 hours.',
    testingOutcome: 'Independent laboratory assays confirm outlet fluoride maintained between 0.8 and 1.15 mg/L across 90-day cartridge cycles.',
    evidenceUrl: 'https://ethioinnovate.et/reports/riftpure-sidama',
    beneficiariesReported: 3420,
    implementationStatus: 'deployed',
    isPublic: true,
    createdAt: '2026-11-08',
    updatedAt: '2026-11-21',
  },
  {
    id: 'ms_tenascan_1',
    innovationId: 'inn_tiletcare_maternal',
    authorId: 'seed_inn_2',
    partnerId: 'seed_partner_health',
    partnerName: 'Amhara Regional Health Bureau',
    stageIndex: 6,
    stageLabel: 'Testing and Validation',
    progressSummary:
      'Clinical usability pilot active in 6 West Gojjam health posts. Health extension workers completed 640 antenatal screenings using the offline triage kit.',
    testingOutcome: '19 high-risk pregnancies flagged and referred early to district hospitals with 100% referral sync reliability.',
    evidenceUrl: 'https://ethioinnovate.et/reports/tenascan-pilot',
    beneficiariesReported: 640,
    implementationStatus: 'validated',
    isPublic: true,
    createdAt: '2026-11-12',
    updatedAt: '2026-11-19',
  },
];

export const SEED_RESOURCES: KnowledgeResource[] = [
  {
    id: 'res_submission_guide',
    title: 'National Innovation Submission & Intellectual Property Declaration Guide',
    resourceType: 'Innovation Guideline',
    category: 'Governance & IP',
    summary:
      'Practical handbook explaining how independent inventors, students, and research groups document technical readiness, declare intellectual property ownership, and submit solutions without requiring a registered company.',
    content:
      'EthioInnovate adopts an inclusive, problem-driven model. Any Ethiopian innovator—whether an independent student, TVET technician, university researcher, or startup—can submit ideas, research outcomes, or prototypes.\n\nKey Submission Principles:\n1. Clear Problem-to-Solution Fit: Explain the root constraints (power, connectivity, affordability, local maintenance).\n2. Transparent IP Ownership: All intellectual property remains with the submitting team or institution; EthioInnovate records timestamped authorship and declaration status.\n3. Incremental Staging: Use the Draft state to refine technical diagrams and validation notes prior to formal evaluation.',
    publisher: 'EthioInnovate Secretariat',
    publishedDate: '2026-10-05',
    createdAt: '2026-10-05',
  },
  {
    id: 'res_evaluation_rubric',
    title: 'Standardized 7-Criteria Innovation Evaluation Framework',
    resourceType: 'Evaluation Standard',
    category: 'Evaluation & Review',
    summary:
      'Detailed scoring rubric and conflict-of-interest protocol used by national evaluators to assess submissions fairly across originality, feasibility, relevance, applicability, impact, scalability, and readiness.',
    content:
      'Every formally submitted innovation is evaluated across seven standardized dimensions scored 1 to 10:\n\n1. Innovation & Originality: Novelty of approach in the Ethiopian context.\n2. Technical Feasibility: Engineering soundness and realistic bill of materials.\n3. Relevance to Challenge: Direct alignment with published problem constraints.\n4. Practical Applicability: Ease of operation and maintenance by end users.\n5. Social & Economic Impact: Measurable benefit to communities, farms, clinics, or industry.\n6. Sustainability & Scalability: Viability of local manufacturing, training, and adoption.\n7. Implementation Readiness: Evidence of testing, prototyping, or field validation.\n\nEvaluators must submit a mandatory Conflict-of-Interest declaration prior to scoring.',
    publisher: 'National Evaluation Advisory Panel',
    publishedDate: '2026-10-14',
    createdAt: '2026-10-14',
  },
  {
    id: 'res_hetriil_collaboration',
    title: 'Coordinating University Research, TVET Workshops, and Industry Linkages (HETRIIL Alignment)',
    resourceType: 'Ecosystem Policy Note',
    category: 'Ecosystem Integration',
    summary:
      'How EthioInnovate complements Ethiopia’s higher-education, research, TVET, and industry-linkage institutions through coordinated referrals, laboratory testing, and implementation matching.',
    content:
      'EthioInnovate operates as complementary national digital infrastructure rather than replacing existing institutions. Through coordinated referrals with higher education, research, TVET, and industry-linkage networks such as HETRIIL:\n\n• University research teams gain direct visibility into real-world challenges from ministries, municipalities, and industries.\n• TVET workshops connect with hardware inventors needing CNC fabrication, welding, and field assembly.\n• Validated prototypes are referred to accredited testing laboratories and industrial implementation partners.\n\nOfficial institutional data-sharing arrangements and formal API integrations are established strictly upon mutual institutional agreement.',
    publisher: 'EthioInnovate Ecosystem Working Group',
    publishedDate: '2026-11-02',
    createdAt: '2026-11-02',
  },
];

export async function seedNationalEcosystemToFirestore(): Promise<void> {
  const batch = writeBatch(db);

  for (const ch of SEED_CHALLENGES) {
    const ref = doc(db, 'challenges', ch.id);
    batch.set(ref, {
      ...ch,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const inn of SEED_INNOVATIONS) {
    const ref = doc(db, 'innovations', inn.id);
    batch.set(ref, {
      ...inn,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const prog of SEED_PROGRAMS) {
    const ref = doc(db, 'programs', prog.id);
    batch.set(ref, {
      ...prog,
      createdAt: serverTimestamp(),
    });
  }

  for (const ms of SEED_MILESTONES) {
    const ref = doc(db, 'milestones', ms.id);
    batch.set(ref, {
      ...ms,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const res of SEED_RESOURCES) {
    const ref = doc(db, 'resources', res.id);
    batch.set(ref, {
      ...res,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_batch');
  }
}
