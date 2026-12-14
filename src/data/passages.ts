import { ExamPresetId, ExamPresetMeta, Passage, PassageCategory } from '../types/typing';

export const EXAM_PRESETS: Record<ExamPresetId, ExamPresetMeta> = {
  'ssc-cgl': {
    id: 'ssc-cgl',
    name: 'SSC CGL (DEST)',
    shortName: 'SSC CGL DEST',
    durationMinutes: 15,
    targetDescription: '2,000 Key Depressions (~27 WPM)',
    speedRequirementText: '>= 2,000 Key Depressions (approx. 27 WPM)',
    errorThresholdText: '<= 5% Error (CPT) or <= 20% (Standard)',
    minNetWpm: 26.67,
    minKeyDepressions: 2000,
  },
  'ssc-chsl': {
    id: 'ssc-chsl',
    name: 'SSC CHSL (LDC / JSA)',
    shortName: 'SSC CHSL',
    durationMinutes: 10,
    targetDescription: '35 WPM (~1,750 Key Depressions)',
    speedRequirementText: '>= 35 WPM Net Speed (>= 1,750 Key Depressions)',
    errorThresholdText: '<= 7% Error (UR / General Standard)',
    minNetWpm: 35,
    minKeyDepressions: 1750,
  },
  'rrb-ntpc': {
    id: 'rrb-ntpc',
    name: 'RRB NTPC (Typing Skill)',
    shortName: 'RRB NTPC',
    durationMinutes: 10,
    targetDescription: '300+ Words (30 WPM Net)',
    speedRequirementText: '>= 300 Words Typed & >= 30 WPM Net Speed',
    errorThresholdText: '5% Mistakes Exempt; -10 Words per Excess Mistake',
    minNetWpm: 30,
    minWordsTyped: 300,
  },
  custom: {
    id: 'custom',
    name: 'Custom Exam Drill',
    shortName: 'Custom',
    durationMinutes: 5,
    targetDescription: 'Flexible Timer (2, 5, 10, or 15 min)',
    speedRequirementText: '>= 30 WPM Benchmark',
    errorThresholdText: '<= 5% Error Benchmark',
    minNetWpm: 30,
  },
};

export const PASSAGE_CATEGORIES: PassageCategory[] = [
  'Government Schemes & Public Policy',
  'Indian Economy, Banking & Union Budget',
  'Railways, Infrastructure & Digital India',
  'Indian Constitution, Polity & Governance',
  'Science, Environment & Current Affairs',
  'Hard Exam Traps',
];

export const BUILTIN_PASSAGES: Passage[] = [
  // Category 1: Government Schemes & Public Policy (3 passages)
  {
    id: 'scheme-pm-kisan',
    title: 'Direct Benefit Transfer and Rural Welfare Architecture',
    category: 'Government Schemes & Public Policy',
    difficulty: 'Standard',
    text: `Over the past decade, the architecture of public welfare delivery in India has undergone a structural transformation driven by digital identity, universal bank accounts, and mobile connectivity. Earlier welfare programmes frequently suffered from duplicate beneficiaries, delayed disbursements, and administrative leakages across multiple intermediary tiers. By linking verified beneficiary registries directly to individual bank accounts, Direct Benefit Transfer has streamlined the flow of subsidies, pensions, scholarships, and agricultural income support across both rural and urban districts.

Under income support initiatives for small and marginal landholding families, quarterly financial assistance is transferred directly into Aadhaar-seeded accounts without manual intervention at local revenue offices. This predictable cash flow enables cultivators to procure certified seeds, balanced fertilizers, and micro-irrigation components ahead of the sowing season without relying on high-interest informal credit. State governments and district administrations conduct periodic land-record verification and electronic KYC drives to ensure that genuine households remain enrolled while ineligible entries are systematically filtered out.

Parallel expansion of financial inclusion through basic savings accounts has brought crores of previously unbanked citizens, particularly women in rural households, into the formal banking ecosystem. Local banking correspondents equipped with biometric micro-ATMs now facilitate doorstep withdrawals, balance inquiries, and crop insurance premium payments even in remote gram panchayats. When combined with targeted cooking fuel subsidies, rural housing grants, and employment guarantee wages credited directly within stipulated timelines, transparent digital delivery has strengthened household resilience against seasonal income shocks.

In addition, unified ration card portability now permits migrant workers and urban daily-wage earners to claim subsidized foodgrains at any automated fair price shop across state boundaries without surrendering family entitlements back home. Real-time stock registers maintained on electronic point-of-sale devices minimize diversion along the public distribution supply chain while alerting district civil supplies officers whenever local godowns run low on wheat, rice, or coarse millets.

Nevertheless, sustaining last-mile efficiency requires continuous investment in grievance redressal portals, reliable rural telecommunications, and regular social audits conducted by gram sabhas. Occasional biometric authentication failures among elderly pensioners or manual labourers underscore the importance of maintaining alternative verification protocols, such as one-time passwords or iris scanners, at fair price shops and service centres. As public policy increasingly emphasizes measurable outcomes over mere budgetary outlays, clean beneficiary databases and real-time monitoring dashboards will remain central to equitable governance and fiscal accountability across every tier of administration.`,
  },
  {
    id: 'scheme-ayushman-health',
    title: 'Universal Health Coverage and Primary Wellness Centres',
    category: 'Government Schemes & Public Policy',
    difficulty: 'Standard',
    text: `Equitable access to affordable medical care has long been recognized as a cornerstone of human capital development and poverty alleviation. High out-of-pocket healthcare expenditure often pushes vulnerable families into severe indebtedness whenever a breadwinner faces hospitalization or chronic illness. To address both preventive care and catastrophic secondary or tertiary treatment costs, national health policy has adopted a dual-track strategy combining grassroots wellness centres with cashless public health assurance.

At the primary level, tens of thousands of upgraded health and wellness centres provide free essential medicines, maternal and child immunization, routine diagnostic screenings for hypertension and diabetes, and teleconsultation linkages with specialist physicians at district hospitals. Early detection of non-communicable diseases reduces emergency hospital admissions and improves long-term patient recovery rates across semi-urban and tribal belts. Community health workers and accredited activists play an indispensable role by conducting household awareness visits and tracking nutritional indicators among adolescent girls and expectant mothers.

At the secondary and tertiary tiers, cashless health assurance entitles eligible socio-economic households to defined annual hospitalization coverage across an extensive network of empanelled public and private hospitals. Paperless pre-authorization workflows, standardized treatment packages, and biometric beneficiary verification allow families to seek surgical, cardiac, or oncology care anywhere in the country through portable coverage entitlements. Dedicated fraud-prevention analytics units audit claims continuously to curb unnecessary procedures and safeguard public funds.

Concurrently, national tuberculosis elimination drives, maternal nutrition stipends, and vector-borne disease surveillance teams integrate laboratory diagnostics with doorstep medicine adherence tracking. Mobile medical units stationed in geographically isolated blocks deliver antenatal check-ups, dental screenings, and cataract referrals to elderly citizens who previously had to travel long distances for basic clinical attention. Public health laboratories connected via digital reporting networks enable rapid outbreak detection and timely containment during seasonal monsoon surges.

Expanding medical education infrastructure alongside public insurance remains equally vital to closing regional disparities in specialist availability. Establishing new district medical colleges, nursing institutes, and generic pharmacy outlets supplying quality unbranded medicines at subsidized prices helps reduce household pharmacy bills substantially. Coordinated digital health records, created strictly with patient consent, will further enable seamless continuity of clinical care whenever citizens relocate or consult specialists across state boundaries.`,
  },
  {
    id: 'scheme-skill-india',
    title: 'Vocational Skilling and Youth Entrepreneurship Ecosystem',
    category: 'Government Schemes & Public Policy',
    difficulty: 'Standard',
    text: `India possesses one of the largest young working-age populations in the world, presenting an unprecedented demographic window to accelerate industrial output and service exports. Converting this demographic advantage into sustained economic productivity depends directly on aligning classroom instruction with evolving industry standards. Traditional academic degrees alone no longer guarantee workplace readiness in sectors transformed by industrial automation, renewable energy maintenance, logistics management, and cloud-enabled enterprise operations.

National skill development missions bring together sector skill councils, industrial training institutes, polytechnics, and private employers to design competency-based curricula certified under a unified national credit framework. Short-term training modules, recognition of prior learning for informal artisans, and structured apprenticeship programmes allow trainees to gain hands-on shop-floor experience while earning monthly stipends. By embedding modern welding simulators, electric vehicle diagnostic kits, and precision manufacturing tools inside district training centres, public institutions aim to raise employability among rural youth and women returning to the workforce.

Alongside wage employment, collateral-free micro-credit facilities support first-generation entrepreneurs, street vendors, weavers, and small workshop owners seeking working capital to formalize and scale their enterprises. Simplified digital registration portals enable micro and small businesses to access public procurement marketplaces, lower-interest working capital loans, and timely invoice settlement mechanisms. District-level incubation hubs provide mentorship in bookkeeping, quality packaging, food safety compliance, and e-commerce onboarding so local artisanal clusters can reach national and international consumers directly.

Special focus is also directed toward emerging green-collar trades such as solar photovoltaic installation, cold-storage technician services, precision agriculture drone operation, and wastewater treatment plant management. Industry partnerships ensure that master trainers undergo periodic refresher workshops at modern manufacturing plants, preventing curriculum obsolescence in fast-moving technical domains. Regional language digital learning portals supplement classroom sessions with interactive video demonstrations and self-paced assessment quizzes accessible on entry-level smartphones.

To maximize placement outcomes, independent third-party assessments and tracer studies track post-training employment retention and wage progression across states. Integrating vocational electives into secondary school timetables further removes the historical social stigma associated with technical trades, preparing adaptable graduates capable of lifelong reskilling in a rapidly shifting global labour market. Public-private apprenticeship councils also update stipend benchmarks periodically so trainees from economically modest households can complete full certification cycles without dropping out prematurely for casual daily wages.`,
  },

  // Category 2: Indian Economy, Banking & Union Budget (3 passages)
  {
    id: 'econ-rbi-monetary',
    title: 'Monetary Policy Framework and Banking Resilience',
    category: 'Indian Economy, Banking & Union Budget',
    difficulty: 'Standard',
    text: `Price stability and financial system resilience form the twin pillars of sustainable macroeconomic growth in an emerging economy. Under the flexible inflation targeting framework, the Monetary Policy Committee evaluates domestic food supply conditions, core services inflation, crude oil movements, and global interest rate cycles before adjusting the benchmark policy repo rate. Clear forward guidance in bi-monthly policy statements helps commercial banks, bond markets, and corporate borrowers calibrate long-term investment plans with greater confidence.

Over recent fiscal cycles, the Indian banking sector has executed a decisive balance-sheet clean-up through strengthened prudential supervision, timely insolvency resolution, and higher provisioning buffers. Gross non-performing asset ratios across scheduled commercial banks have declined substantially from earlier peak levels, while capital adequacy ratios remain comfortably above statutory regulatory thresholds. Improved asset quality has enabled public and private lenders alike to expand credit flow toward manufacturing capacity, renewable power projects, housing finance, and micro-enterprises without compromising underwriting discipline.

Simultaneously, the rapid adoption of real-time payment rails and account aggregator frameworks has reshaped retail credit assessment and cash management. Small merchants who previously lacked formal collateral can now share verified digital transaction histories and goods and services tax returns with regulated lenders to secure instant working capital lines. Meanwhile, robust cybersecurity mandates, two-factor authentication standards, and consumer grievance ombudsman schemes reinforce public trust as digital transaction volumes continue to set fresh monthly records across metropolitan and tier-three towns.

In the cooperative and regional rural banking tiers, core banking platform upgrades and centralized liquidity support have improved branch governance, audit compliance, and crop loan disbursement timeliness. Financial literacy camps organized jointly by lead district managers and rural self-help federations educate first-time borrowers on credit discipline, interest calculation transparency, and safe digital banking practices to guard against phishing and unauthorized payment links.

External sector stability also benefits from healthy foreign exchange reserves, steady software and business process service exports, and resilient remittance inflows. While geopolitical supply disruptions and erratic monsoon patterns occasionally complicate food price management, coordinated supply-side interventions and disciplined liquidity management allow monetary authorities to balance growth momentum with durable macroeconomic stability. Periodic stress-testing exercises conducted across major commercial banks verify capital resilience against hypothetical interest rate shocks and global credit tightening.`,
  },
  {
    id: 'econ-union-budget',
    title: 'Fiscal Consolidation and Capital Expenditure Priorities',
    category: 'Indian Economy, Banking & Union Budget',
    difficulty: 'Moderate',
    text: `The annual Union Budget serves not merely as an accounting statement of government receipts and disbursements, but as a strategic fiscal roadmap balancing social protection, public investment, and debt sustainability. In recent budgetary frameworks, fiscal policy has placed unmistakable emphasis on multi-year capital expenditure as the primary engine for crowding in private sector investment. Allocations toward national highways, dedicated freight corridors, urban mass transit, and rural logistics parks generate immediate construction employment while lowering economy-wide transportation costs over the medium term.

Equally critical is the steady glide path toward fiscal consolidation, aimed at narrowing the central fiscal deficit as a percentage of gross domestic product. Improved tax buoyancy, driven by electronic invoicing, faceless tax assessments, and broadened direct taxpayer compliance, has strengthened sovereign revenue mobilization without imposing abrupt rate hikes. By curbing off-budget borrowings and improving transparency in public sector enterprise accounting, the Union Finance Ministry enhances sovereign credit credibility and moderates long-term government borrowing yields in domestic debt markets.

Under the cooperative fiscal federalism framework, interest-free fifty-year capital loans extended to state governments incentivize reforms in urban land-use planning, power distribution utility efficiency, and digital property registries. Rationalization of centrally sponsored schemes further ensures that funds reach priority sectors such as clean drinking water, nutritional security, and agricultural research with minimal administrative duplication. Meanwhile, targeted customs duty adjustments promote domestic value addition in electronics manufacturing, medical devices, and green hydrogen electrolyzers.

On the expenditure management front, just-in-time fund release mechanisms prevent idle cash balances from accumulating across state treasuries and autonomous implementing agencies. Linking treasury releases directly to verified milestone utilization certificates significantly lowers sovereign interest costs while accelerating physical execution on irrigation canals, rural roads, and municipal sanitation networks. Sovereign green bond issuances have also broadened the domestic investor base for climate-aligned infrastructure projects.

As global trade growth faces periodic headwinds, disciplined fiscal management paired with structural deregulation keeps domestic demand resilient. Transparent quarterly expenditure reviews and outcome-based parliamentary oversight remain essential to ensure that every rupee appropriated from the Consolidated Fund of India delivers durable public assets and measurable citizen welfare. Medium-term fiscal policy statements tabled alongside annual budget documents further anchor market expectations regarding public debt reduction and sovereign bond issuance calendars.`,
  },
  {
    id: 'econ-gst-formalization',
    title: 'Indirect Tax Harmonization and Supply Chain Integration',
    category: 'Indian Economy, Banking & Union Budget',
    difficulty: 'Moderate',
    text: `Before the introduction of the Goods and Services Tax, India's domestic market operated as a fragmented mosaic of central excise duties, state value-added levies, entry taxes, and cascading octroi charges. Interstate cargo trucks routinely waited hours at state border checkpoints for physical document verification, inflating inventory holding costs and discouraging manufacturers from building centralized regional warehouses. Harmonizing more than a dozen central and state levies into a single destination-based consumption tax represented a landmark achievement in cooperative federalism.

Under the unified indirect tax architecture, the GST Council brings together the Union Finance Minister and state finance representatives to deliberate by consensus on rate structures, exemptions, and compliance simplifications. Automated input tax credit matching through the electronic portal encourages suppliers across the value chain to issue valid tax invoices, steadily expanding the formal tax base. The subsequent rollout of electronic waybills for interstate movement of goods eliminated border checkposts across the country, dramatically reducing turnaround times for logistics operators and cold-chain distributors.

To ease compliance burdens on smaller traders and manufacturers, quarterly return filing options and higher composition thresholds allow eligible businesses to remit modest flat-rate taxes with minimal paperwork. Data analytics tools cross-verify outward supply filings against electronic invoice registries and bank transactions, helping revenue authorities detect fraudulent input credit claims without subjecting honest enterprises to intrusive physical inspections.

Furthermore, automated refund processing for zero-rated exports has improved working capital liquidity for textile mills, pharmaceutical formulators, engineering workshops, and IT service providers. By integrating customs electronic data interchange portals with domestic tax registries, export consignments are cleared more rapidly while preventing duplicate drawback claims. Digital grievance resolution desks and simplified appellate tribunal procedures also provide predictable legal recourse for disputed classifications and valuation interpretations.

Steady growth in gross monthly indirect tax collections has bolstered revenue certainty for both the Union and state exchequers, enabling expanded public investments in schools, hospitals, and municipal services. Continuing efforts to simplify rate slabs and resolve inverted duty structures in key manufacturing segments will further enhance export competitiveness and ease of doing business across India's integrated national market. Real-time harmonization between state commercial tax portals and central analytics networks also ensures faster verification of newly registered enterprises without impeding genuine commerce.`,
  },

  // Category 3: Railways, Infrastructure & Digital India (3 passages)
  {
    id: 'infra-railways-modernization',
    title: 'Railway Electrification, Freight Corridors and Passenger Safety',
    category: 'Railways, Infrastructure & Digital India',
    difficulty: 'Standard',
    text: `Indian Railways serves as the indispensable logistical backbone of the national economy, transporting millions of passengers and vast quantities of coal, steel, cement, foodgrains, and containerized freight every day. In recent years, the national transporter has accelerated capital investments across track doubling, broad-gauge electrification, automated signalling, and modern rolling stock manufacturing to relieve chronic network congestion on trunk routes. Achieving near-complete broad-gauge electrification substantially lowers imported diesel dependence while reducing traction energy expenses and carbon emissions across passenger and freight operations.

The operationalization of Dedicated Freight Corridors along the eastern and western industrial belts marks a watershed shift in domestic cargo logistics. By separating heavy, double-stack container trains from mixed passenger traffic, freight corridors permit higher average speeds, heavier axle loads, and predictable transit schedules for industrial shippers and agricultural exporters. Simultaneously, semi-high-speed indigenous trainsets featuring regenerative braking, aerodynamic profiles, and automated plug doors have elevated intercity rail travel standards across major commercial corridors.

Passenger safety and station modernization receive parallel priority under comprehensive infrastructure renewal programmes. Replacing unmanned level crossings with road overbridges and underpasses, deploying ultrasonic rail flaw detection systems, and installing indigenous automatic train protection technologies on high-density routes aim to eliminate human signal-passing errors. At major junction stations, redesigned concourses, escalators, integrated multimodal bus-metro connections, and real-time digital passenger information boards improve daily commuter convenience and accessibility for senior citizens and persons with disabilities.

Workshop modernization and digital predictive maintenance initiatives further reduce unscheduled locomotive failures and coach turnaround delays. IoT-enabled axle-box temperature sensors and automated wayside wheel impact detectors identify mechanical wear early during active transit, allowing depot engineers to schedule preventive servicing before components fail. Meanwhile, solar rooftops mounted across station platforms and maintenance sheds supply clean auxiliary power for lighting and signalling systems.

As freight modal share shifts gradually from congested highways toward energy-efficient rail networks, multimodal cargo terminals developed alongside industrial hubs will play a decisive role in reducing national logistics costs and supporting sustainable industrial expansion across hinterland districts. Dedicated high-capacity parcel vans and refrigerated cargo rakes are also connecting horticultural cooperatives directly to metropolitan wholesale markets within predictable overnight transit windows, curbing post-harvest spoilage and strengthening farmer realizations across distant producing belts.`,
  },
  {
    id: 'infra-digital-public-goods',
    title: 'Digital Public Infrastructure and Citizen Service Portals',
    category: 'Railways, Infrastructure & Digital India',
    difficulty: 'Standard',
    text: `India's Digital Public Infrastructure model demonstrates how open, interoperable technology standards can unlock population-scale innovation while preserving sovereign public oversight. Rather than relying on proprietary closed platforms, foundational layers built around verifiable digital identity, instant inter-bank payments, and consent-based document wallets enable both public agencies and private startups to deliver low-cost services to hundreds of millions of citizens. This modular architecture has reduced customer onboarding costs dramatically and bridged longstanding geographic barriers between metropolitan centres and rural blocks.

Through cloud-based digital document lockers, students, job applicants, and vehicle owners can store and share cryptographically signed academic certificates, driving licences, and registration records directly from official issuers. Public service commissions and university admission portals increasingly verify applicant credentials electronically in seconds, eliminating the expense and delay of notarized paper photocopies. Similarly, unified public procurement portals mandate open competitive bidding for government ministries and state departments, fostering wider participation by micro and small enterprises while curating verifiable audit trails.

At the grassroots level, common service centres operated by village-level entrepreneurs serve as assisted digital access points where citizens can apply for birth certificates, land extracts, passport appointments, and pension life certificates without travelling to distant district headquarters. Regional language voice interfaces and mobile-friendly portal designs are gradually empowering first-time internet users to navigate civic services independently.

Open digital commerce protocols are also extending these public infrastructure principles to neighbourhood grocery stores, local artisans, and regional transport operators. By allowing small sellers to become discoverable across multiple consumer applications without paying prohibitive platform commissions, decentralized digital networks foster fair competition and broader rural market access. Real-time translation tools and accessible web design standards further ensure equitable usability for persons with visual or hearing impairments.

Strengthening data protection safeguards, institutionalizing regular security audits of critical information systems, and expanding broadband fibre connectivity to every gram panchayat remain essential next steps. When designed with clear privacy boundaries and open application programming interfaces, digital public goods transform everyday governance into a faster, fairer, and more transparent experience for every resident. International technical cooperation initiatives are now sharing open-source reference architectures with partner developing nations seeking scalable digital identity and instant payment systems.`,
  },
  {
    id: 'infra-ports-highways',
    title: 'Multimodal Logistics, Expressways and Port Connectivity',
    category: 'Railways, Infrastructure & Digital India',
    difficulty: 'Moderate',
    text: `Seamless physical connectivity across highways, coastal ports, inland waterways, and regional airports forms the foundation of competitive manufacturing and regional economic integration. Under integrated master planning frameworks, infrastructure ministries now coordinate alignment approvals, forest clearances, and utility shifting on unified geospatial platforms before inviting construction tenders. This synchronized approach prevents costly post-award delays where newly paved highways remained disconnected from railway yards or industrial estates for years.

Expansion of access-controlled expressways and economic corridors has cut intercity freight transit times markedly, improving cold-chain viability for perishable horticulture produce and dairy supplies moving from agrarian interiors to consumption hubs. Automated electronic toll collection using radio-frequency identification tags has replaced cash lanes at national toll plazas, reducing fuel wastage from idling commercial vehicles and generating transparent traffic analytics for maintenance planning. Alongside highway widening, wayside amenities equipped with clean restrooms, EV charging bays, and driver rest dormitories are steadily improving highway safety standards.

Maritime infrastructure upgrades focus on mechanized berth handling, deeper draft channels, and direct rail-road evacuation linkages at major ports along both the eastern and western coastlines. Reduced vessel turnaround times allow Indian exporters of textiles, engineering goods, pharmaceuticals, and refined products to integrate more reliably into global container shipping schedules. Concurrently, regional air connectivity initiatives have operationalized dozens of underserved airstrips in hilly, northeastern, and tier-two towns, stimulating tourism, emergency medical evacuation, and high-value cargo movement.

In parallel, developing navigable inland waterways along major river basins provides an economical, low-emission transport alternative for bulk commodities such as cement, fly ash, fertilizers, and foodgrains. Upgrading river terminals with modern floating cranes, night navigation beacons, and multimodal road links eases pressure on saturated rail and highway corridors across densely populated plains. Digital port community systems synchronize customs clearance, container scanning, and gate scheduling for logistics fleets.

Mobilizing long-term institutional capital through infrastructure investment trusts and toll-operate-transfer concessions recycles operational public assets into fresh greenfield projects, ensuring sustainable infrastructure financing without overstretching annual budgetary allocations. Unified digital freight corridors linking customs warehouses, railway sidings, and coastal container terminals will continue reducing logistics turnaround times across export clusters. Standardized electronic weigh-in-motion bridges along national freight corridors also deter overloaded commercial axles, extending pavement durability and lowering annual highway resurfacing expenditures.`,
  },

  // Category 4: Indian Constitution, Polity & Governance (2 passages)
  {
    id: 'polity-constitution-federalism',
    title: 'Constitutional Values, Fundamental Duties and Cooperative Federalism',
    category: 'Indian Constitution, Polity & Governance',
    difficulty: 'Standard',
    text: `Adopted after nearly three years of rigorous debate in the Constituent Assembly, the Constitution of India establishes a sovereign, democratic republic anchored in justice, liberty, equality, and fraternity. Far more than a technical legal charter, it serves as a living social document balancing individual fundamental rights with collective responsibilities toward national unity and human dignity. Independent constitutional bodies, including the Election Commission, the Comptroller and Auditor General, and the Union and State Public Service Commissions, uphold institutional integrity across electoral cycles and changes in political leadership.

India's constitutional framework combines a strong Union structure with vibrant federal autonomy, dividing legislative and executive subjects across the Union, State, and Concurrent Lists under the Seventh Schedule. Mechanisms such as the Inter-State Council, Finance Commission awards, and parliamentary standing committees ensure continuous dialogue between New Delhi and state capitals on shared priorities ranging from disaster relief to interstate river management. Furthermore, the Seventy-third and Seventy-fourth Constitutional Amendments institutionalized rural panchayats and urban municipalities as the third tier of self-governance, mandating regular local elections and reserving representation for women and marginalized communities.

An independent judiciary vested with the power of judicial review acts as the ultimate guardian of constitutional supremacy and citizen rights. Through constitutional remedies and public interest litigation, courts have widened access to justice on matters involving environmental protection, workplace safety, clean air, and procedural fairness in administrative action. At the same time, Fundamental Duties remind every citizen of the civic obligation to safeguard public property, promote scientific temper, preserve composite cultural heritage, and respect democratic institutions.

Meanwhile, the Directive Principles of State Policy continue to guide legislative agendas toward equitable distribution of material resources, universal legal aid, living wages, and early childhood nutrition. Although non-justiciable in court, these foundational ideals shape welfare statutes, labour codes, and environmental regulations passed by Parliament and state assemblies over successive decades, ensuring progressive social reform remains aligned with constitutional morality.

Effective governance thrives when legislative debate, executive accountability, judicial independence, and informed civic participation operate in constitutional harmony, reinforcing public confidence in democratic rules and transparent public administration. Regular parliamentary committee scrutiny of delegated legislation, independent audit observations, and statutory human rights reports ensures that administrative power remains strictly bounded by constitutional checks and balances across every level of government.`,
  },
  {
    id: 'polity-civil-services-ethics',
    title: 'Administrative Accountability, Transparency and Citizen Charters',
    category: 'Indian Constitution, Polity & Governance',
    difficulty: 'Moderate',
    text: `Modern public administration expects civil servants and clerical functionaries alike to combine procedural precision with empathy, integrity, and responsiveness toward ordinary citizens. Government offices handle vast volumes of correspondence, statutory filings, land records, service dossiers, and financial sanctions every working day, where even minor clerical inaccuracies can delay legitimate citizen entitlements for months. Adopting standardized file management protocols, time-bound service delivery guarantees, and clear citizen charters transforms bureaucratic routine into predictable public service.

Legislative measures guaranteeing the right to information have empowered citizens, researchers, and civil society organizations to seek official records, expenditure statements, and project inspection reports from public authorities within statutory timelines. Proactive disclosure of departmental budgets, recruitment notifications, tender awards, and transfer policies on public websites reduces information asymmetry and curbs discretionary favouritism. Similarly, e-office workflows that replace physical paper movement with digitally signed electronic files create immutable timestamps for every noting and approval stage.

Ethical conduct in public office demands strict adherence to impartiality, conflict-of-interest disclosures, and economical stewardship of taxpayer resources. Capacity-building programmes designed for newly inducted central and state government personnel emphasize domain competence, digital literacy, courteous public communication, and sensitivity toward senior citizens, rural applicants, and persons with special needs. Independent vigilance commissions and internal audit teams reinforce preventive accountability by identifying procedural bottlenecks before systemic irregularities take root.

Centralized public grievance portals further enable applicants to lodge complaints directly against delayed pension disbursements, municipal sanitation lapses, or erroneous revenue entries, routing escalations automatically to supervisory officers when deadlines lapse. Quarterly performance reviews increasingly evaluate administrative units not only on file disposal volume, but also on citizen satisfaction ratings, audit compliance scores, and accuracy of official correspondence. Clear delegation of financial and administrative authority helps district offices resolve routine cases promptly without unnecessary upward referrals.

Ultimately, institutional credibility rests on consistent adherence to the rule of law rather than individual discretion. When public offices treat every applicant file with punctuality, accuracy, and respectful transparency, administrative governance fulfils the constitutional promise of responsive service to the people. Standardized bilingual service counters, simplified self-attestation declarations, and periodic citizen feedback audits ensure that public administration continues evolving toward accessible, empathetic, and accountable service delivery nationwide.`,
  },

  // Category 5: Science, Environment & Current Affairs (2 passages)
  {
    id: 'sci-space-solar-mission',
    title: 'Indigenous Space Exploration and Satellite Applications',
    category: 'Science, Environment & Current Affairs',
    difficulty: 'Standard',
    text: `India's space programme stands as a global benchmark for cost-effective engineering, scientific perseverance, and societal application of orbital technology. Originally conceived to harness satellite communications for mass literacy, rural tele-education, and cyclone forecasting, national space capabilities now span heavy-lift launch vehicles, interplanetary exploration, regional navigation constellations, and high-resolution earth observation satellites. Milestones such as soft lunar landing near the south polar region and dedicated solar observation missions positioned at Lagrangian points underscore the depth of indigenous propulsion, guidance, and thermal engineering talent.

Beyond headline scientific discoveries, everyday civilian benefits from orbital infrastructure touch nearly every economic sector. Real-time ocean-state advisories alert coastal fishing communities to potential fishing zones and severe cyclonic storms days in advance, dramatically reducing loss of life along eastern and western seaboards. Multispectral crop-monitoring satellites help agricultural ministries forecast seasonal harvests, map groundwater recharge zones, and verify crop-loss assessments transparently during droughts or unseasonal hailstorms. Meanwhile, regional navigation signals support railway locomotive tracking, maritime vessel guidance, and precision surveying for highway corridors.

Recent policy reforms opening the space sector to private startups, academic incubators, and commercial launch-pad sharing have energized a new wave of domestic aerospace entrepreneurship. Young engineering teams are developing small-satellite launch vehicles, synthetic aperture radar constellations, and green propellant thrusters while leveraging testing facilities built by national space centres. Strict compliance with international space debris mitigation guidelines and orbital collision avoidance protocols remains integral to sustainable satellite operations.

Parallel advancements in cryogenic upper-stage engines, autonomous orbital docking experiments, and radiation-hardened avionics prepare the domestic ecosystem for sustained low-earth-orbit research and deeper planetary missions. Collaborative atmospheric observatories shared with partner space agencies enhance global climate modelling, glacier retreat tracking across the Himalayan ranges, and early warning systems for landslides, forest fires, and coastal flooding across vulnerable tropical regions.

Continued investment in reusable launch stages, human spaceflight safety systems, and deep-space ground tracking stations ensures that scientific curiosity continues to yield practical socio-economic dividends across the nation. University satellite programmes and open-data geospatial portals further inspire young students across regional campuses to engage directly with orbital data analysis, telemetry processing, and climate resilience research for local civic applications.`,
  },
  {
    id: 'sci-renewable-climate',
    title: 'Clean Energy Transition, Grid Storage and Climate Resilience',
    category: 'Science, Environment & Current Affairs',
    difficulty: 'Moderate',
    text: `Balancing rapid industrial growth with long-term decarbonization represents one of the defining policy and engineering challenges of the twenty-first century. As electricity demand rises alongside expanding manufacturing plants, metro rail networks, and domestic cooling needs, transitioning the national power mix toward solar, wind, hydro, and nuclear generation is critical for both energy security and climate commitments. Large-scale solar parks in arid regions and offshore wind assessments along coastal belts have steadily driven down renewable generation tariffs over the past decade.

Integrating high shares of intermittent solar and wind electricity into the national grid requires parallel modernization of high-voltage green transmission corridors and grid-scale energy storage systems. Pumped hydro storage plants and utility battery banks store surplus daytime solar output to meet evening peak demand reliably without forcing thermal stations into uneconomic cycling. At the distribution level, smart meters, rooftop solar net-metering schemes, and agricultural solar feeder separation programmes empower farmers and urban households alike to generate clean daytime power while reducing technical line losses.

Alongside clean power generation, industrial decarbonization initiatives promote green hydrogen production for hard-to-abate sectors such as fertilizers, steelmaking, and long-haul maritime shipping. Urban climate resilience strategies simultaneously emphasize rainwater harvesting, urban wetland restoration, heat-action plans for outdoor workers, and electric public bus fleets to curb particulate air pollution in densely populated cities. Afforestation drives along degraded river basins and mangrove conservation along vulnerable deltas provide vital natural buffers against coastal erosion and extreme weather events.

At the same time, circular economy policies encourage material recovery from end-of-life vehicles, industrial slag utilization in highway embankments, and formal electronic-waste recycling facilities to recover rare metals safely. Building-efficiency codes promoting passive cooling, reflective roofs, and district cooling networks curb peak summer electricity surges while keeping urban workspaces productive and resilient under rising ambient temperatures.

Technological innovation, predictable regulatory frameworks, and affordable green finance together enable developing economies to pursue clean prosperity without compromising energy access for millions of emerging households. Regional grid balancing centres, domestic solar module manufacturing clusters, and transparent carbon credit registries will remain indispensable pillars in achieving net-zero emission milestones while safeguarding reliable power for hospitals, schools, railways, and small enterprises.`,
  },

  // Category 6: Hard Exam Traps: Number, Date, Currency & Punctuation Heavy Drills (2 passages)
  {
    id: 'trap-budget-figures',
    title: 'Statistical Notification, Currency & Date Precision Drill',
    category: 'Hard Exam Traps',
    difficulty: 'Trap Heavy',
    text: `Vide Notification No. F.14(3)/2025-Budget-II dated 18-07-2025, the Department of Expenditure revised the ceiling for capital works from Rs. 4,85,200.50 to Rs. 6,12,750.00 across 14 regional divisions. Under Section 28(B) of the General Financial Rules (GFR-2017), all procurement proposals exceeding Rs. 25,00,000/- must carry prior concurrence of the Internal Finance Wing (IFW) before 31-03-2026. In Q1 (April-June 2025), actual utilization stood at 34.82%, compared to 29.15% during the corresponding quarter of FY 2024-25; however, three zones (Zone-II, Zone-IV, and Zone-IX) reported delays ranging between 12 and 47 working days!

Examine the revised schedule carefully: Batch-A (Codes 101-145) is allotted Rs. 1,42,890/- at 6.75% simple interest; Batch-B (Codes 146-210) receives Rs. 2,08,450/- at 7.25% per annum, compounded half-yearly on 30th September and 31st March. Can zonal officers re-appropriate savings above 10.5% without headquarters' explicit sanction? No! Paragraph 9(iv)(a) specifies: "Any diversion beyond Rs. 50,000/- or 10% of the sanctioned head, whichever is lower, shall require countersignature under Form GFR-19A."

Monthly expenditure returns (Form-42/Rev.) must be uploaded between the 1st and 7th of each succeeding month, failing which automated portal alerts (Codes E-401, E-402, and E-409) are triggered at 17:30 hrs IST. During FY 2023-24, 1,842 vouchers worth Rs. 93.64 crore were reconciled; by 15-11-2025, pending audit paras dropped from 628 to 114 (an 81.85% reduction). Note the helpline extensions: 011-2309-4410, 011-2309-4412 (Ext. 204/209), and email queries marked "URGENT - AUDIT/2025-26".

Further breakdown under Annexure-IV(c) lists 18 district treasuries: Sector-I (Rs. 14,75,320.25), Sector-II (Rs. 19,84,110.75), and Sector-III (Rs. 22,09,455.00), yielding a composite variance of +4.68% over Revised Estimates (RE 2024-25). Tenders received after 15:00 hrs on 24-09-2025 via Portal ID "eprocure.gov.in/bid-789" stand automatically rejected under Clause 11(2)(d). Check all challan numbers (#CH-9045/A, #CH-9046/B), TDS deductions (2.0% u/s 194C; 10.0% u/s 194J), and GSTIN prefixes ("07AAAC...", "27AABG...") twice! Please verify decimals, hyphens, parentheses, slashes, and capitalization accurately before final submission; even a single misplaced comma in Rs. 12,45,678.90 or "FY 2025-26" alters official audit figures substantially. Finally, submit signed hard-copy schedules (Form-88/D, Pages 1-14) to Room No. 304 (North Block) by 16:45 hrs on 05-12-2025 without fail, citing Reference #FIN/EXP/2025/912-C and Bank IFSC Code "SBIN0000691" for prompt electronic reconciliation.`,
  },
  {
    id: 'trap-railway-circular',
    title: 'Railway Circular, Codes, Timetables & Punctuation Drill',
    category: 'Hard Exam Traps',
    difficulty: 'Trap Heavy',
    text: `Eastern & Northern Zonal Circular No. RRB/ESTT/2026/09-B (dated 04/02/2026) directs all Divisional Personnel Officers (DPOs) to verify biometric attendance logs for 3,450 newly empanelled Level-2, Level-3, and Level-5 candidates across 18 railway divisions. Train No. 12301 (Howrah-New Delhi Rajdhani Express) departs Platform No. 9 at 16:50 hrs and covers 1,451 km in 17 hrs 15 mins, whereas Freight Rake #DFC-704B runs via Kanpur-Tundla (Route Code: NCR/ALD-08) at a maximum permissible speed of 100 km/h (with 22.5-tonne axle load).

Check the shift roster accurately: Shift-I (06:00-14:00 hrs) requires 148 Station Masters, 92 Pointsmen, and 64 Signal Maintainers; Shift-II (14:00-22:00 hrs) deploys 136, 88, and 59 personnel respectively; Shift-III (22:00-06:00 hrs) retains 94 night-duty staff on 15-day rotational cycles. Allowances updated under 7th CPC Cell-4/2026 include: Night Duty Allowance at Rs. 412.50 per shift; Running Allowance at Rs. 535.75 per 100 km; and House Rent Allowance (X, Y, Z cities) at 30%, 20%, and 10% respectively.

"Have all safety inspection certificates (Form S-11/Rev.3) been countersigned by the Sr. Divisional Safety Officer?" asked Memo #44-C/2026! Replies are due via RailNet ID "dpo.coord@zone-04.in" by 28-02-2026 (18:00 hrs sharp). Note these tricky abbreviations and symbols carefully: M/s Bharat Heavy Electricals Ltd., C/o Chief Workshop Manager, Pin-211001, Ref. No. 78/A-II (Vol. III), Item #19(b), and 99.94% punctuality index!

Additionally, Locomotive Sheds #WAP-7/30412 and #WAG-9H/41890 completed 1,25,400 km scheduled overhauls on 19-01-2026 (at 09:45 hrs IST), recording 96.4% regenerative braking efficiency across gradients of 1-in-150! Track maintenance blocks (Caution Order #CO-812/2026) restrict speeds to 30 km/h between Km 412/6 and Km 419/14 (Up & Down lines) until 22:15 hrs on 09/03/2026. Dispatch monthly logbooks in sealed envelopes marked "CONFIDENTIAL - ESTT/R-4" via Speed Post (Pin: 110001). Operators frequently lose half-marks on hyphens ("09-B"), slashes ("04/02/2026"), apostrophes ("Officer's"), colons, and uppercase acronyms ("NCR/ALD-08", "DPOs", "CPC"). Maintain steady rhythm across numeric rows, Shift keys, and punctuation clusters without looking down at the keyboard. Finally, confirm receipt of Revised Time-Table Amendment #TA-07/2026 (Effective 01-04-2026) for Train Nos. 12951/12952, 12002, and 22436 (Vande Bharat Express), ensuring zero discrepancies in Platform Nos. 1-16, Coach Codes (B1-B12, A1-A3, E1), and Emergency Control Desk Phone 011-2338-5590 (Ext. 108/112).`,
  },
];

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countKeyDepressions(text: string): number {
  return text.length;
}
