/**
 * Centralized structured data for Sudhersen S's Academic Portfolio, Web-GIS Showcase,
 * Tamil Nadu AQI Portal, GeoNotes Blog & Book-Format Menu Configuration.
 *
 * Edits made in the browser's Admin Studio are persisted locally and can be exported
 * directly as an updated data.js file to publish permanently on GitHub Pages.
 */

const DEFAULT_SITE_DATA = {
  siteConfig: {
    name: "Sudhersen S",
    shortName: "Sudhersen S",
    brandSub: "M.Sc. Geography · CUTN",
    monogram: "SS",
    // Set to "profile.jpg" or upload directly via Admin Studio.
    profilePhoto: null,
    cvPath: "SUDHERSEN_S_Resume.pdf",
    cvButtonLabel: "Download CV (PDF)",
    email: "sudhersendharmapuri@gmail.com",
    linkedin: "https://linkedin.com/in/sudhersen-s-dpi",
    github: "https://github.com/sen1012-tech",
    location: "Dharmapuri / Thiruvarur, Tamil Nadu, India",
    portraitLocation: "Dharmapuri / Thiruvarur, TN",
    portraitStatus: "UGC NET · Ph.D. Admission",
    heroKicker: "ACADEMIC PORTFOLIO & WEB-GIS ATLAS",
    heroRole: "M.Sc. Geography Postgraduate | UGC NET Qualified (Ph.D. Admission) | GIS, Remote Sensing & Hazard Modelling",
    heroBio1:
      "Geography postgraduate at the Department of Geography, Central University of Tamil Nadu (CUTN) focused on physical, human, and environmental geography—applying GIS, Remote Sensing, terrain modelling, and spatial analysis to climate change, natural hazards, disaster management, coastal environments, and sustainable development.",
    heroBio2:
      "Completed summer research internship in Fluvial & Coastal Geomorphology at the National Centre for Earth Science Studies (NCESS), Thiruvananthapuram, and presented watershed prioritization research using AHP/WLC at GeoVista 2026.",
    highlights: [
      "UGC NET Geography (June 2026)",
      "NCESS Research Intern",
      "M.Sc. CGPA: 8.88/10",
      "IGS State 3rd Rank"
    ],
    defaultCoords: {
      lat: 10.7726,
      lng: 79.6344,
      label: "CUTN · THIRUVARUR"
    }
  },

  // Book Chapters / Top Menu Bar (editable order, labels & visibility in Admin Studio)
  navMenu: [
    { id: "home", label: "Home", chapterTitle: "Chapter 01 · Profile & Atlas Overview", visible: true },
    { id: "journey", label: "Spatial Journey", chapterTitle: "Chapter 02 · Interactive Spatial Journey", visible: true },
    { id: "projects", label: "Works & Internships", chapterTitle: "Chapter 03 · Research, Internships & Web-GIS", visible: true },
    { id: "aqi", label: "TN AQI Map", chapterTitle: "Chapter 04 · Tamil Nadu Air Quality Portal", visible: true },
    { id: "blog", label: "GeoNotes", chapterTitle: "Chapter 05 · GeoNotes Field Essays", visible: true },
    { id: "credentials", label: "Workshops & Bio", chapterTitle: "Chapter 06 · Credentials, Workshops & Personal Data", visible: true },
    { id: "references", label: "References", chapterTitle: "Chapter 07 · Contact & Academic References", visible: true }
  ],

  // Editable Section Headings & Subtitles across every book page
  sectionCopy: {
    journeyEyebrow: "CHAPTER 02 · INTERACTIVE WEB-GIS STORY MAP",
    journeyTitle: "Spatial Journey",
    journeySubtitle:
      "Geographic milestones across Tamil Nadu & Kerala—from school foundations and rural field surveys in Dharmapuri to NCESS coastal research and postgraduate studies at CUTN. Click any milestone to fly across the map.",
    projectsEyebrow: "CHAPTER 03 · WORKS, PROJECTS & INTERNSHIPS",
    projectsTitle: "Featured Research & Web-GIS Works",
    projectsSubtitle:
      "Geospatial internships, national conference presentations, open-source 3D & environmental Web-GIS deployments, and primary fieldwork investigations.",
    aqiEyebrow: "CHAPTER 04 · ENVIRONMENTAL WEB-GIS DEPLOYMENT",
    aqiTitle: "Tamil Nadu Air Quality Portal — 38-District Web-GIS",
    aqiSubtitle:
      "Live interactive Web-GIS portal monitoring district-level Air Quality Index (AQI) conditions across all 38 districts of Tamil Nadu, hosted on GitHub Pages.",
    blogEyebrow: "CHAPTER 05 · FIELD NOTES & TECHNICAL WRITING",
    blogTitle: "GeoNotes — Field Notes & Spatial Essays",
    blogSubtitle:
      "Practical workflows, methodology reflections, and open Web-GIS tutorials from fieldwork, internships, and postgraduate geography research.",
    credentialsEyebrow: "CHAPTER 06 · ACADEMIC PROFILE, WORKSHOPS & PERSONAL DATA",
    credentialsTitle: "Academic Credentials, Skills & Certifications",
    credentialsSubtitle:
      "Verified academic progression, national eligibility qualification, geospatial toolkit, specialized workshops, and personal background.",
    referencesEyebrow: "CHAPTER 07 · CONNECT & ACADEMIC VERIFICATION",
    referencesTitle: "Contact & Academic References",
    referencesSubtitle:
      "Open to Ph.D. research discussions, GIS & Remote Sensing collaborations, coastal/fluvial hazard modelling projects, and academic inquiries."
  },

  // Dedicated Showcase Details for Tamil Nadu AQI Web-GIS Portal
  aqiShowcase: {
    title: "Tamil Nadu Air Quality Portal — 38-District Web-GIS",
    badge: "Live Web-GIS Portal",
    period: "2026 · Active Deployment",
    liveUrl: "https://sen1012-tech.github.io/tamilnadu-aqi-gis/",
    repoUrl: "https://github.com/Sen1012-tech/tamilnadu-aqi-gis",
    summary:
      "An interactive Web-GIS dashboard visualizing real-time and district-wise Air Quality Index (AQI) metrics across all 38 administrative districts of Tamil Nadu—designed for environmental geography interpretation, air-pollution spatial pattern tracking, and public awareness.",
    highlights: [
      "Covers all 38 districts of Tamil Nadu with interactive spatial exploration",
      "Zero-backend static Web-GIS hosted cleanly on GitHub Pages",
      "Built for atmospheric & environmental geography monitoring and hazard awareness"
    ],
    mapImageId: null,
    pdfId: null,
    pdfTitle: ""
  },

  // Highlighted Experience & Conference Cards (shown on Chapter 03)
  experienceHighlights: [
    {
      id: "exp-ncess",
      badge: "Research Internship",
      badgeStyle: "badge-emerald",
      date: "Jun – Aug 2026",
      institution: "National Centre for Earth Science Studies (NCESS), Thiruvananthapuram",
      role: "Research Intern — Fluvial & Coastal Geomorphology",
      description:
        "Conducted fluvial-coastal geomorphological mapping, DEM terrain modelling, and volumetric change analysis using multi-temporal satellite imagery, DEMs, and GIS datasets."
    },
    {
      id: "exp-geovista",
      badge: "National Conference Paper",
      badgeStyle: "badge-teal",
      date: "10 – 11 Sep 2026",
      institution: "GeoVista 2026 — Central University of Tamil Nadu (CUTN)",
      role: "Paper Presenter & Talent Hunt Participant (Carto Crafters '26 & Serene Lens '26)",
      description:
        "Presented \"Multi-Criteria Geospatial Prioritization of Micro-Watersheds for Climate-Resilient Watershed Management and Rural Planning: A Case Study of Vaniyar River Basin\" (AHP/WLC)."
    },
    {
      id: "exp-gac-ug",
      badge: "Undergraduate Research",
      badgeStyle: "badge-amber",
      date: "2024 – 2025",
      institution: "Government Arts College (Autonomous), Coimbatore",
      role: "UG Project: Rural Drinking Water Spatial Assessment",
      description:
        "Performed primary field surveys, handheld GPS mapping, and spatial water resource assessment in Settikari Panchayat, Dharmapuri District."
    }
  ],

  journeyLocations: [
    {
      id: "thiruvarur-cutn",
      order: "01",
      city: "Thiruvarur (CUTN)",
      institution: "Central University of Tamil Nadu (CUTN)",
      title: "M.Sc. Geography & GeoVista 2026 Presenter",
      period: "2025 – Present",
      coords: [10.7726, 79.6344],
      zoom: 12,
      badge: "Current Base · CGPA 8.88/10",
      summary:
        "M.Sc. Geography (2025–Present, CGPA 8.88/10) & GeoVista 2026 National Conference Presenter at the Department of Geography, School of Earth Sciences.",
      tags: ["M.Sc. Geography", "GeoVista 2026", "Vaniyar Basin AHP"]
    },
    {
      id: "thiruvananthapuram-ncess",
      order: "02",
      city: "Thiruvananthapuram (NCESS)",
      institution: "National Centre for Earth Science Studies",
      title: "Research Intern — Fluvial & Coastal Geomorphology",
      period: "Jun – Aug 2026",
      coords: [8.5241, 76.9366],
      zoom: 12,
      badge: "Research Internship",
      summary:
        "Conducted fluvial-coastal geomorphological mapping, DEM terrain modelling, and volumetric change analysis using multi-temporal satellite imagery and GIS datasets.",
      tags: ["Coastal Geomorphology", "Volumetric DEM", "Earth Sciences"]
    },
    {
      id: "coimbatore-gac",
      order: "03",
      city: "Coimbatore (Govt. Arts College)",
      institution: "Government Arts College (Autonomous), Bharathiar University",
      title: "B.Sc. Geography & UG Water Resource Thesis",
      period: "2022 – 2025",
      coords: [11.0018, 76.9628],
      zoom: 12,
      badge: "B.Sc. CGPA 8.90/10 · IGS Rank 3",
      summary:
        "B.Sc. Geography (2022–2025, CGPA 8.90/10), UG Drinking Water Spatial Thesis, and State Third Place in the 15th IGS Talent Test (Jan 2025).",
      tags: ["B.Sc. Geography", "UG Thesis", "IGS Award"]
    },
    {
      id: "dharmapuri-settikari",
      order: "04",
      city: "Dharmapuri (Settikari Panchayat & KV Dharmapuri)",
      institution: "Settikari Field Site & Kendriya Vidyalaya Dharmapuri",
      title: "Home Base, UG Primary Field Survey & CBSE Schooling",
      period: "2020 – 2025",
      coords: [12.1211, 78.1582],
      zoom: 12,
      badge: "Field Site & Schooling",
      summary:
        "Home base in Dharmapuri District: primary GPS field surveys and rural drinking water accessibility mapping at Settikari Panchayat, plus CBSE Class X (78.2%) & XII (90.2%) at KV Dharmapuri.",
      tags: ["GPS Field Survey", "Settikari Panchayat", "KV Dharmapuri"]
    },
    {
      id: "chennai-anna-univ",
      order: "05",
      city: "Chennai (Anna University — CWR & IRS)",
      institution: "Centre for Water Resources (CWR) & Institute of Remote Sensing (IRS)",
      title: "Water Resources Engineering & Geospatial Intelligence Workshops",
      period: "Feb & Sep 2026",
      coords: [13.0110, 80.2363],
      zoom: 12,
      badge: "Technical Workshops",
      summary:
        "Attended national workshops on Next-Gen Water Resources Engineering (AI, ML, IoT, Digital Twins & Climate Resilience at CWR) and Geospatial Intelligence (IRS).",
      tags: ["CWR Digital Twins", "IRS Geospatial AI", "Anna University"]
    }
  ],

  projects: [
    {
      id: "tamilnadu-aqi-webgis",
      title: "Tamil Nadu Air Quality Portal — 38-District Web-GIS",
      category: "Web-GIS Apps",
      badge: "Live Web-GIS",
      period: "2026",
      institution: "Environmental Geography Web-GIS · GitHub Pages",
      svgVariant: "aqi-gis",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "Interactive 38-district Air Quality Index (AQI) Web-GIS portal for Tamil Nadu providing live atmospheric quality monitoring and district-scale environmental visualization.",
      tools: ["Web-GIS", "AQI Monitoring", "38 Districts", "Environmental GIS", "GitHub Pages"],
      liveDemoUrl: "https://sen1012-tech.github.io/tamilnadu-aqi-gis/",
      githubUrl: "https://github.com/Sen1012-tech/tamilnadu-aqi-gis",
      caseStudy: {
        subtitle: "Live 38-District Environmental Web-GIS Portal · Tamil Nadu",
        overview:
          "Urbanization, vehicular corridors, and seasonal meteorological shifts generate marked spatial gradients in air quality across Tamil Nadu. This Web-GIS application aggregates and maps district-level AQI conditions across all 38 districts in an accessible static browser interface.",
        methodology: [
          "Structured 38-district administrative spatial boundaries for responsive browser rendering.",
          "Integrated live/updated AQI status categorization with intuitive color ramps and district inspection controls.",
          "Deployed purely on static web architecture via GitHub Pages for instant accessibility."
        ],
        outcomes: [
          "Publicly accessible live at sen1012-tech.github.io/tamilnadu-aqi-gis/.",
          "Demonstrates applied environmental geography and Web-GIS engineering."
        ]
      }
    },
    {
      id: "ncess-fluvial-coastal-volumetric",
      title: "Fluvial & Coastal Geomorphology Volumetric Analysis (NCESS Internship)",
      category: "Research & Publications",
      badge: "Research Internship",
      period: "Jun – Aug 2026",
      institution: "National Centre for Earth Science Studies (NCESS), Thiruvananthapuram",
      svgVariant: "coastal-dem",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "Multi-temporal satellite imagery analysis, DEM terrain modelling, and volumetric sediment/landform change assessment across dynamic fluvial-coastal interfaces.",
      tools: ["DEM Modelling", "Multi-Temporal RS", "ArcGIS Pro", "QGIS", "Volumetric Change"],
      liveDemoUrl: null,
      githubUrl: null,
      caseStudy: {
        subtitle: "National Centre for Earth Science Studies (NCESS), Thiruvananthapuram · Summer Research Internship",
        overview:
          "During June–August 2026 at NCESS, this research internship investigated morphodynamic adjustments across coupled fluvial and coastal landforms. By integrating multi-temporal optical satellite imagery with Digital Elevation Models (DEMs), the workflow quantified spatial shoreline/channel shifts alongside net volumetric accretion and erosion patterns.",
        methodology: [
          "Pre-processed and co-registered multi-temporal satellite scenes and elevation surfaces to a unified spatial reference and vertical datum.",
          "Delineated fluvial-coastal geomorphic units (channel bars, estuarine margins, shoreline zones, and adjacent low-lying landforms).",
          "Generated DEM of Difference (DoD) surfaces to compute positive (deposition/accretion) and negative (erosion/scour) volume budgets.",
          "Cross-checked morphometric signatures and elevation profiles to distinguish sustained geomorphic change from noise."
        ],
        outcomes: [
          "Produced standardized thematic geomorphological maps and volumetric change tables suitable for coastal hazard assessment.",
          "Strengthened applied workflows combining quantitative terrain surface differencing with Earth-observation time series."
        ]
      }
    },
    {
      id: "vaniyar-watershed-ahp",
      title: "Vaniyar River Basin Micro-Watershed Prioritization (GeoVista 2026)",
      category: "Research & Publications",
      badge: "National Conference Paper",
      period: "10 – 11 Sep 2026",
      institution: "GeoVista 2026 National Conference, Central University of Tamil Nadu (CUTN)",
      svgVariant: "watershed-ahp",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "National conference paper presentation: \"Multi-Criteria Geospatial Prioritization of Micro-Watersheds for Climate-Resilient Watershed Management and Rural Planning: A Case Study of Vaniyar River Basin\" using AHP/WLC.",
      tools: ["AHP / WLC", "Morphometry", "Hydrological GIS", "ArcMap / QGIS", "Rural Planning"],
      liveDemoUrl: null,
      githubUrl: null,
      caseStudy: {
        subtitle: "Paper Presented at GeoVista 2026 National Conference · CUTN, Thiruvarur",
        overview:
          "Semi-arid and sub-humid river basins in Tamil Nadu require targeted soil-and-water conservation investments rather than uniform interventions. This study evaluated micro-watersheds within the Vaniyar River Basin by combining drainage morphometry, terrain derivatives, and land-use indicators inside an Analytic Hierarchy Process (AHP) and Weighted Linear Combination (WLC) framework.",
        methodology: [
          "Delineated basin boundaries and micro-watershed sub-units from hydrologically conditioned DEMs using flow direction and accumulation tools.",
          "Computed linear, areal, and relief morphometric parameters alongside slope, drainage density, and land-use/land-cover layers.",
          "Constructed pairwise comparison matrices in AHP (checking Consistency Ratio CR < 0.10) to derive objective indicator weights.",
          "Aggregated standardized thematic criteria via WLC to rank micro-watersheds into High, Moderate, and Low priority zones for climate-resilient rural planning."
        ],
        outcomes: [
          "Identified critical erosion-prone and runoff-sensitive micro-watersheds for check dams, percolation ponds, and vegetative conservation.",
          "Presented full findings at GeoVista 2026 National Conference (10–11 Sep 2026) at CUTN."
        ]
      }
    },
    {
      id: "kabini-3d-terrain-webmap",
      title: "Interactive 3D Terrain Web Map — Kabini Region",
      category: "Web-GIS Apps",
      badge: "Live Web-GIS",
      period: "2026",
      institution: "Independent Web-GIS Deployment · GitHub Pages",
      svgVariant: "terrain-3d",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "Interactive browser-based 3D terrain visualization of the Kabini region built using QGIS & Qgis2threejs and deployed as a zero-backend static web application on GitHub Pages.",
      tools: ["QGIS", "Qgis2threejs", "Three.js / WebGL", "DEM Visualization", "GitHub Pages"],
      liveDemoUrl: "https://sen1012-tech.github.io/3_d_map/",
      githubUrl: "https://github.com/Sen1012-tech/3_d_map",
      caseStudy: {
        subtitle: "WebGL 3D Terrain Showcase · Publicly Deployed on GitHub Pages",
        overview:
          "Desktop terrain surfaces are powerful for analysis, yet sharing elevation context with non-GIS stakeholders often relies on flat screenshots. This project transforms Kabini region DEM and thematic overlays into an interactive browser-accessible 3D scene where users can orbit, tilt, zoom, and inspect relief characteristics without GIS software.",
        methodology: [
          "Prepared clipped terrain DEMs and satellite/thematic basemap overlays in QGIS under a consistent projected coordinate system.",
          "Configured vertical exaggeration, lighting, and WebGL scene export parameters through the Qgis2threejs plugin.",
          "Optimized static HTML/JS/asset bundles for lightweight loading and hosted directly via GitHub Pages."
        ],
        outcomes: [
          "Demonstrates end-to-end open-source desktop-to-web geospatial publishing.",
          "Accessible directly at sen1012-tech.github.io/3_d_map/ across modern desktop and mobile browsers."
        ]
      }
    },
    {
      id: "settikari-drinking-water-fieldwork",
      title: "Drinking Water Spatial Analysis — Settikari Panchayat, Dharmapuri",
      category: "Cartography & Fieldwork",
      badge: "UG Research Thesis",
      period: "2024 – 2025",
      institution: "Government Arts College (Autonomous), Coimbatore",
      svgVariant: "field-water",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "Undergraduate research project combining primary household field surveys, handheld GPS point mapping, and spatial accessibility assessment of rural drinking water infrastructure.",
      tools: ["Primary Field Survey", "GPS Mapping", "Ground-Truthing", "Spatial Accessibility", "Thematic GIS"],
      liveDemoUrl: null,
      githubUrl: null,
      caseStudy: {
        subtitle: "Undergraduate Geography Research Project · Settikari Panchayat, Dharmapuri District",
        overview:
          "Rural drinking water security depends not only on aggregate supply volume, but on spatial proximity, seasonal reliability, and source distribution across habitations. This undergraduate thesis examined drinking water access across Settikari Panchayat in Dharmapuri District through direct primary field data collection and GIS mapping.",
        methodology: [
          "Conducted structured household and community field interviews to record water source types, supply frequency, and seasonal stress.",
          "Captured precise GPS coordinates of public taps, overhead tanks, handpumps, borewells, and settlement clusters.",
          "Imported field logs into GIS to generate buffer/proximity zones, spatial distribution maps, and underserved pocket diagnostics."
        ],
        outcomes: [
          "Pinpointed spatial gaps in equitable drinking water coverage at the panchayat scale.",
          "Combined primary human geography fieldwork with quantitative spatial representation."
        ]
      }
    },
    {
      id: "geovista-talent-hunt-cartography",
      title: "GeoVista Talent Hunt '26 — Carto Crafters '26 & Serene Lens '26",
      category: "Cartography & Fieldwork",
      badge: "Geovisualization & Photo Docs",
      period: "10 – 11 Sep 2026",
      institution: "Central University of Tamil Nadu (CUTN), Thiruvarur",
      svgVariant: "carto-talent",
      imageId: null,
      pdfId: null,
      pdfTitle: "",
      summary:
        "Competitive thematic cartographic design, geovisualization layout crafting (Carto Crafters '26), and geographical/environmental visual documentation (Serene Lens '26) at GeoVista 2026.",
      tools: ["Thematic Cartography", "Map Layout Design", "Geovisualization", "Environmental Docs"],
      liveDemoUrl: null,
      githubUrl: null,
      caseStudy: {
        subtitle: "GeoVista 2026 National Conference Events · CUTN, Thiruvarur",
        overview:
          "Effective geography communicates spatial evidence through both precision cartography and field observation. At GeoVista 2026, participation spanned two complementary creative-technical tracks: Carto Crafters '26 (competitive thematic cartography) and Serene Lens '26 (geographical and environmental visual documentation).",
        methodology: [
          "Applied cartographic visual hierarchy, balanced symbolization, figure-ground contrast, and clean marginalia (scale bars, north arrows, legends, graticules) under time-bound event constraints.",
          "Curated field-oriented environmental imagery highlighting landform processes, human-environment interactions, and landscape interpretation."
        ],
        outcomes: [
          "Demonstrated synthesis of rigorous spatial data representation with visual clarity and environmental storytelling."
        ]
      }
    }
  ],

  blogPosts: [
    {
      slug: "estuarine-dem-analysis",
      title: "Understanding Estuarine & Coastal Change Through Multi-Temporal DEM Analysis",
      category: "Geomorphology",
      date: "August 2026",
      readTime: "6 min read",
      tags: ["DEM of Difference", "Coastal Geomorphology", "NCESS", "Volumetric Analysis"],
      summary:
        "How multi-temporal elevation models, careful datum harmonization, and DEM of Difference (DoD) workflows turn snapshots of coastlines and river mouths into measurable sediment budgets.",
      sections: [
        {
          heading: "Why Two-Dimensional Shoreline Lines Are Not Enough",
          paragraphs: [
            "Coastlines and estuaries are among the fastest-changing physical systems on Earth. Tracking a shoreline polygon across multi-temporal satellite imagery tells us whether a beach or river bar retreated landward or prograded seaward in planform—but it hides what happens vertically.",
            "Two cross-sections with the exact same shoreline position can hold vastly different sediment volumes depending on berm height, foreshore slope, or intertidal bar thickness. Incorporating Digital Elevation Models (DEMs) adds the third dimension needed to quantify erosion and deposition in cubic meters."
          ]
        },
        {
          heading: "The Core Workflow: From Raw Elevation to DEM of Difference (DoD)",
          paragraphs: [
            "During my research internship at the National Centre for Earth Science Studies (NCESS), working with fluvial-coastal landforms underscored how sensitive volumetric estimates are to pre-processing rigor. A reliable multi-temporal workflow follows four non-negotiable stages:"
          ],
          bullets: [
            "Horizontal & Vertical Co-Registration: Align multi-date elevation rasters to a common CRS and vertical datum (mean sea level / orthometric height) before subtracting grids.",
            "Hydro-Geomorphic Masking: Separate active channels, intertidal flats, dense vegetation canopies, and permanent infrastructure so canopy height changes aren't mistaken for sand accretion.",
            "DEM of Difference Computation: Subtract the earlier surface (T1) from the later surface (T2) so positive values represent net accretion and negative values represent net erosion.",
            "Minimum Level of Detection (LoD) Thresholding: Filter out pixel noise within sensor vertical uncertainty bounds so volumetric totals reflect true geomorphic change."
          ]
        },
        {
          heading: "Interpreting Volumetric Budgets for Coastal Resilience",
          paragraphs: [
            "Once uncertainty-filtered, DoD surfaces reveal spatial hotspots—such as downdrift sediment starvation, tidal inlet migration, or monsoon channel scouring—that inform coastal zone management, dredging planning, and nature-based shoreline protection."
          ],
          codeNote: "Net Volume Change (ΔV) = Σ [ (Z_t2 - Z_t1) × Cell_Area ]  for |Z_t2 - Z_t1| ≥ LoD"
        }
      ]
    },
    {
      slug: "ahp-micro-watershed-prioritization",
      title: "Applying AHP & Multi-Criteria Decision Analysis to Micro-Watershed Prioritization",
      category: "GIS & Remote Sensing",
      date: "September 2026",
      readTime: "7 min read",
      tags: ["AHP", "WLC", "Watershed Management", "Vaniyar Basin", "GeoVista 2026"],
      summary:
        "A practical breakdown of combining drainage morphometry, terrain slopes, and Saaty's Analytic Hierarchy Process inside GIS to rank micro-watersheds for climate-resilient rural planning.",
      sections: [
        {
          heading: "The Challenge of Prioritizing Conservation in Semi-Arid Basins",
          paragraphs: [
            "When funds and engineering capacity for watershed restoration are limited, planners cannot treat every square kilometer identically. In basins such as the Vaniyar River Basin, variations in relief, bifurcation ratio, drainage density, soil permeability, and land cover mean some micro-watersheds generate flash runoff and severe topsoil loss while others serve primarily as recharge corridors.",
            "Presented at GeoVista 2026 (CUTN), our framework integrates terrain and morphometric evidence with Multi-Criteria Decision Analysis (MCDA) to make prioritization transparent, repeatable, and spatially explicit."
          ]
        },
        {
          heading: "Structuring the Analytic Hierarchy Process (AHP)",
          paragraphs: [
            "Developed by Thomas L. Saaty, AHP translates expert hydrological and geographic judgment into normalized criterion weights via pairwise comparison matrices (1–9 preference scale). Rather than guessing arbitrary percentages, consistency is mathematically verified:"
          ],
          bullets: [
            "Select Diagnostic Thematic Layers: Slope gradient, drainage density, stream frequency, bifurcation ratio, LULC class, and topographic wetness / relief indicators.",
            "Normalize Rasters to a Common Suitability/Risk Scale: Reclassify physical units onto a uniform 1–5 vulnerability scale so slope degrees and drainage density can be combined meaningfully.",
            "Compute Pairwise Matrix & Consistency Ratio (CR): Confirm CR < 0.10 to ensure criterion judgments are logically coherent.",
            "Weighted Linear Combination (WLC): Multiply each standardized thematic layer by its AHP weight and sum across each micro-watershed polygon to classify Very High, High, Moderate, and Low priority zones."
          ]
        },
        {
          heading: "From Priority Ranks to Rural Action",
          paragraphs: [
            "Mapping high-priority micro-watersheds alongside village boundaries allows rural planning agencies to site check dams, contour trenches, and agroforestry buffers where they deliver maximum groundwater recharge and erosion control under changing rainfall regimes."
          ],
          codeNote: "Priority_Index = Σ ( w_i × x_i )   where Σ w_i = 1  and  Consistency Ratio (CR) < 0.10"
        }
      ]
    },
    {
      slug: "desktop-gis-to-github-pages",
      title: "From Desktop GIS to the Web: Hosting Interactive Geospatial Projects on GitHub Pages",
      category: "Web-GIS",
      date: "October 2026",
      readTime: "5 min read",
      tags: ["Web-GIS", "Qgis2threejs", "Leaflet.js", "GitHub Pages", "Static Hosting"],
      summary:
        "How geography students and researchers can publish interactive 3D terrain scenes and lightweight Leaflet web maps directly from static repositories—with zero server costs or backend maintenance.",
      sections: [
        {
          heading: "Bridging the Gap Between QGIS Desktop and Browser Audiences",
          paragraphs: [
            "Most academic GIS projects live inside local project folders as `.qgz` files or static exported PNGs tucked inside a thesis appendix. While static layouts remain essential for print journals, web-native maps let collaborators, recruiters, and community stakeholders inspect spatial patterns interactively.",
            "Static hosting on GitHub Pages provides an ideal zero-backend foundation: HTML, CSS, JavaScript, GeoJSON, and exported WebGL terrain assets load over HTTPS directly from a repository."
          ]
        },
        {
          heading: "Two Reliable Patterns for Student & Research Web-GIS",
          paragraphs: [
            "Depending on whether your spatial story centers on 3D landform relief or multi-point geographic context, two open-source workflows work smoothly without Node build pipelines:"
          ],
          bullets: [
            "3D Terrain Export with QGIS + Qgis2threejs: Ideal for elevation models, river valleys, and topographic showcases like my Kabini Region 3D Web Map. Clip your DEM carefully and downsample texture tiles so mobile browsers stay responsive.",
            "2D Interactive Story Maps with Leaflet.js: Lightweight, extensible, and works harmoniously with GeoJSON overlays, switchable basemaps, and custom sidebar narratives.",
            "Relative Paths Everywhere: Always reference scripts, stylesheets, and assets using relative paths (`./assets/...` or `assets/...`) rather than leading slashes so deployments work identically at both custom domains and `username.github.io/repo-name/` subpaths."
          ]
        },
        {
          heading: "Best Practices Before Pushing to GitHub",
          paragraphs: [
            "Keep GeoJSON geometries simplified to the scale your map needs, strip private attributes from field survey tables before committing, and test both desktop and 390px mobile viewports to confirm map controls and popups stay crisp and legible."
          ],
          codeNote: "QGIS Project (CRS: EPSG:4326 / 3857) → Lightweight GeoJSON / Qgis2threejs → Relative-Path Static Push → GitHub Pages"
        }
      ]
    }
  ],

  resumeData: {
    education: [
      {
        degree: "Master of Science (M.Sc.) in Geography",
        institution: "Central University of Tamil Nadu (CUTN), Thiruvarur",
        period: "2025 – Present",
        score: "CGPA: 8.88 / 10 (88%)",
        highlight: "Postgraduate research in GIS, Remote Sensing, Fluvial-Coastal Geomorphology & Watershed Modelling"
      },
      {
        degree: "Bachelor of Science (B.Sc.) in Geography",
        institution: "Government Arts College (Autonomous), Coimbatore (Bharathiar University)",
        period: "2022 – 2025",
        score: "CGPA: 8.90 / 10 (89%)",
        highlight: "Undergraduate Thesis on Rural Drinking Water Spatial Analysis; IGS State 3rd Rank Awardee"
      },
      {
        degree: "Higher Secondary Certificate (HSC – Class XII)",
        institution: "Kendriya Vidyalaya, Dharmapuri (CBSE)",
        period: "2022",
        score: "Percentage: 90.2%",
        highlight: "Senior Secondary Board Examination"
      },
      {
        degree: "Secondary School Leaving Certificate (SSLC – Class X)",
        institution: "Kendriya Vidyalaya, Dharmapuri (CBSE)",
        period: "2020",
        score: "Percentage: 78.2%",
        highlight: "Secondary School Board Examination"
      }
    ],
    honors: [
      {
        title: "UGC NET (Geography) — Qualified",
        date: "June 2026",
        subtitle: "University Grants Commission – National Eligibility Test · Category: Ph.D. Admission",
        featured: true
      },
      {
        title: "State Third Place — IGS Founder Prof. N. Subrahmanyam Award",
        date: "07 Jan 2025",
        subtitle: "The Indian Geographical Society (15th State Level Talent Test – Undergraduate)",
        featured: false
      }
    ],
    personalData: {
      fullName: "Sudhersen S",
      homeDistrict: "Dharmapuri, Tamil Nadu, India",
      academicBase: "Central University of Tamil Nadu (CUTN), Thiruvarur",
      researchFocus: "GIS, Remote Sensing, Geomorphology & Hazard Modelling",
      languages: [
        { name: "Tamil", level: "Native Proficiency" },
        { name: "English", level: "Professional Proficiency" },
        { name: "Hindi", level: "Proficient" }
      ]
    },
    skillsGroups: [
      {
        title: "GIS & Remote Sensing Software",
        icon: "layers",
        items: ["ArcGIS (ArcMap, ArcGIS Pro)", "QGIS", "ENVI", "Google Earth Engine (GEE)"]
      },
      {
        title: "Spatial & Analytical Techniques",
        icon: "sliders-horizontal",
        items: [
          "LULC Classification",
          "Terrain & DEM Analysis",
          "Georeferencing",
          "Thematic Cartography",
          "Multi-Criteria Decision Analysis (AHP / WLC)"
        ]
      },
      {
        title: "Domain & Hazard Modelling",
        icon: "shield-alert",
        items: [
          "Coastal & Fluvial Geomorphology",
          "Watershed Prioritization",
          "Climate & Heat Wave Analysis",
          "Hazard & Vulnerability Modelling"
        ]
      },
      {
        title: "Fieldwork & Documentation",
        icon: "map-pinned",
        items: [
          "GPS-Based Data Acquisition",
          "Ground-Truthing",
          "Primary Field Surveys",
          "Technical Report Writing"
        ]
      }
    ],
    workshops: [
      {
        title: "Next-Gen Water Resources Engineering: AI, ML, IoT, Digital Twins & Climate Resilience",
        organizer: "Centre for Water Resources (CWR), Anna University, Chennai",
        date: "25 – 26 Sep 2026",
        type: "Two-Day Workshop"
      },
      {
        title: "Hands-On Heat Wave Analysis Using Satellite Data & Google Earth Engine",
        organizer: "India Space Academy (ISA), Department of Space Education",
        date: "16 Aug 2026",
        type: "Summer Workshop"
      },
      {
        title: "Geospatial Intelligence: Capacity Building for the Future",
        organizer: "Institute of Remote Sensing (IRS), Anna University, Chennai",
        date: "28 Feb 2026",
        type: "National Level Workshop"
      },
      {
        title: "Aerial Surveying & Mapping Techniques",
        organizer: "Tamil Nadu Skill Development Corporation (TNSDC)",
        date: "2025",
        type: "Technical Certification"
      },
      {
        title: "Geospatial Modelling of Urban Environment",
        organizer: "Indian Space Research Organisation (ISRO), Government of India",
        date: "2024",
        type: "ISRO Certification"
      },
      {
        title: "Climate Change Adaptation Policies",
        organizer: "Government Arts College (Autonomous), Coimbatore",
        date: "2024",
        type: "Academic Workshop"
      }
    ],
    references: [
      {
        name: "Dr. K. Balasubramani",
        role: "Associate Professor & Head",
        department: "Department of Geography, School of Earth Sciences",
        institution: "Central University of Tamil Nadu (CUTN), Thiruvarur",
        email: "geobalas@cutn.ac.in"
      },
      {
        name: "Dr. Arun Prasad Kumar",
        role: "Assistant Professor",
        department: "Department of Geography, School of Earth Sciences",
        institution: "Central University of Tamil Nadu (CUTN), Thiruvarur",
        email: "arunprasad@cutn.ac.in"
      }
    ],
    referencesNote: "Full contact details available upon academic or recruitment inquiry."
  },

  // Optional showcase media items (maps, field photos, work PDFs) manageable in Admin Studio
  uploadedGallery: []
};

// Runtime mutable copy (hydrated with any browser localStorage overrides in main.js)
const SITE_DATA = JSON.parse(JSON.stringify(DEFAULT_SITE_DATA));
