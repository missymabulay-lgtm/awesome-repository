/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Paper } from '../types';

export const INITIAL_PAPERS: Paper[] = [
  {
    id: "paper-01",
    title: "Attention-Driven Spatial-Temporal Fusion for Multi-Agent Path Planning in Densely Populated Warehouses",
    authors: ["Elena Rostova", "Marcus Vance", "Siddharth Nair"],
    authorType: "Employees",
    abstract: "Multi-agent path planning (MAPP) remains a significant bottleneck in modern automated logistics. Existing approaches often rely on localized heuristics or centralized solvers, which suffer from poor scalability and collision rates in high-density environments. In this paper, we propose ASTF-Net (Attention-Driven Spatial-Temporal Fusion Network), a decentralized deep reinforcement learning framework. ASTF-Net incorporates a spatial transformer that dynamically weighs the proximity and intentions of neighboring agents, coupled with a temporal Gated Recurrent Unit (GRU) to model dynamic obstacle trajectories. We evaluate ASTF-Net across standard industrial layouts with up to 250 active agents. Our empirical results demonstrate a 24.3% reduction in average travel time.",
    journal: "ESS Research Journal",
    year: 2024,
    category: "Computer Science",
    keywords: ["Multi-Agent Navigation", "Deep Reinforcement Learning", "Transformers"],
    researchType: "Experimental Research",
    doi: "10.1109/TASE.2024.3349102",
    campus: "Las Piñas",
    fullText: `INTRODUCTION
In modern automated distribution complexes, hundreds of mobile drive units must coordinate pathways concurrently. Establishing collision-free, minimal-delay paths is NP-hard. Centralized scheduling techniques provide guarantees but exhibit poor scaling profiles when swarm cardinalities grow larger than ~100.

METHODOLOGY
We introduce ASTF-Net (Attention-Driven Spatial-Temporal Fusion Network). The spatial attention module maps surrounding agent coordinates onto an embedded state space. Attention weights determine visual priority, while temporal cells project states into the future based on past heading vectors.

EXPERIMENTAL SETUP
Evaluations were executed in simulation environments resembling modern fulfillment warehouses. Grid-based structures spanning 100x100 spatial cells housed variable agent quotas (50 to 250).

RESULTS
Across repetitive episodes of warehouse routing, ASTF-Net achieved standard convergence in fewer than 15,000 training iterations. Collision occurrences fell to absolute zero in most environments, with localized deadlock auto-resolution resolving 98.6% of localized trapping situations. Average travel time showed a marked improvement over prior state-of-the-art DRL frameworks.`
  },
  {
    id: "paper-02",
    title: "CRISPR-CasCatalyst: High-Efficiency In-Vivo Gene Editing of Myocardial Tissue with Enhanced Dual-AAV Delivery Vectors",
    authors: ["Dr. Sarah Jenkins", "Kenji Takahashi", "Aisha Al-Mansoor"],
    authorType: "Employees",
    abstract: "In-vivo therapeutics targeting cardiac conditions are frequently hindered by poor transfection efficiency and microvascular occlusion during viral vector deployment. Here, we present CRISPR-CasCatalyst, a synthesized Cas9 variant engineered for increased kinetic turnover and lower off-target cleavage ratios, packaged within a novel cardiac-tropic Adeno-Associated Virus serotype (dual AAV-Myo9). By leveraging dual-vector split-intein reassembly, we successfully encapsulated the size-constrained editing machinery.",
    journal: "Academic Quarterly review",
    year: 2025,
    category: "Biomedicine",
    keywords: ["Gene Editing", "CRISPR-Cas9", "Cardiology"],
    researchType: "Applied Research",
    doi: "10.1038/s41587-025-0192-x",
    campus: "Cavite",
    fullText: `ABSTRACT & CLINICAL BACKGROUND
In vivo gene therapies for adult myocardial tissue face steep transfection barriers. Ventricular muscles feature low receptor densities for traditional AAV serotypes. 

ENGINEERING THE MYO9 CARRIER
To solve this, we evolved the novel dual AAV-Myo9 vector, showing a 12-fold increase in cardiac selectivity relative to liver binding. The Cas9 variant - CasCatalyst - contains structural modifications targeting steric clashes near the protospacer adjacent motif (PAM).

IN VIVO PROTOCOLS
We utilized transgenic mice with targeted cardio-pathologies. Injections occurred via intravenous systemic catheters. Serial echocardiograms gathered functional indicators weekly.

THERAPEUTIC EFFECTS
Our molecular analytics confirmed durable targeted disruptions on PCSK9 segments. Myocardial protein levels decreased dramatically. Off-target PCR analysis across key regulatory genes showed absolute alignment with native phenotypes, verifying minimal systemic risk.`
  },
  {
    id: "paper-03",
    title: "Coherence Optimization in Silicon-Vacancy Center Qubits via Symmetric Superlattice Acoustic Noise Filtering",
    authors: ["Liam O'Connor", "Professor Chloe Zhang"],
    authorType: "Learners",
    abstract: "Silicon-vacancy (SiV) centers in diamond are leading candidates for quantum network nodes due to their exceptional optical properties and compatibility with nanophotonic integration. However, their ground-state orbital degeneracy renders them highly susceptible to acoustic phonons, leading to rapid spin dephasing at temperatures above 100 mK. In this work, we demonstrate a novel phononic bandgap engineering technique using a symmetric superlattice structure fabricated directly adjacent to the SiV centers.",
    journal: "Student Research Journal",
    year: 2023,
    category: "Quantum Physics",
    keywords: ["Quantum Computing", "Silicon Vacancy", "Cryogenics"],
    researchType: "Experimental Research",
    doi: "10.1103/PhysRevLett.131.050601",
    campus: "Las Piñas",
    fullText: `BACKGROUND & THEORY
SiV diamond centers demonstrate robust optical emission, but phonon interaction limits coherence at sub-Kelvin limits. This necessitates complex dillusion refrigerators. 

SUPERLATTICE DESIGN & NUMERICAL ANALYSES
We fabricated asymmetric arrays of alternating nanoscale diamond / silicon layers. Finite element method (FEM) simulations identified a broad phonetic lock in the 50 GHz regime.

EXPERIMENTAL APPARATUS
Coherent properties were monitored using optical Rabi oscillations and microwave spin echoes under a 1.2 K helium-4 bath cryostat setup.

COHERENCE OUTCOMES
The phonon bottleneck created by the crystalline phononic boundaries reduced spin decay rates significantly. Spin-echo decay curves fitted with linear regressions highlighted a coherence multiplication of over 60-fold, unlocking viable solid-state quantum repeaters.`
  },
  {
    id: "paper-04",
    title: "Neural Correlates of Cognitive Load under Digital Interface Saturation: An fMRI Study of Continuous Task Switching",
    authors: ["Sophia Sterling", "David K. Miller"],
    authorType: "Learners",
    abstract: "The rapid evolution of modern software environments has subjected users to unprecedented levels of multitasking, yet the neurological effects of persistent notifications and visual dashboard clutter remain poorly understood. We present an fMRI study investigating the neural correlates of cognitive load under progressive interface saturation across 48 healthy adult subjects.",
    journal: "Student Behavioral Annual",
    year: 2024,
    category: "Neuroscience",
    keywords: ["Functional MRI", "Cognitive Load", "Human-Computer Interaction"],
    researchType: "Case Study",
    doi: "10.1162/jocn_a_02114",
    campus: "Cavite",
    fullText: `STUDY CONTEXT
Human attention mechanisms evolved for serial processing, yet contemporary visual workspaces push cognitive engines to perform concurrent parallel tasking.

FMRI IMAGING PROTOCOLS
We utilized a high-resolution 3T scanner. During imaging, participants completed complex scheduling tasks while a remote client injected erratic popups, sidebar alerts, and chat indicators.

NEUROIMAGING DATA ANALYSIS
We observed continuous BOLD activations inside the cortical nodes during staggered sessions.

BEHAVIORAL CORRELATIONS
We observed a direct sigmoidal breakdown in performance when visual saturation crossed a critical tipping point. Prefrontal and parietal regions exhibited sustained saturation, after which attention shifted to basic reaction mechanisms, decreasing qualitative analysis capacities.`
  },
  {
    id: "paper-05",
    title: "Perovskite-Silicon Tandem Solar Cells: Enhancing Photon Harvesting Efficiencies beyond the SQ-Limit via Gradient-Doped Interlayers",
    authors: ["Hassan Al-Husseini", "Dr. Clara Dupont", "Yang Ji-Woo"],
    authorType: "Employees",
    abstract: "Perovskite-silicon tandem configurations represent the dual-junction vanguard in global photovoltaics, yet structural recombination loss at the silicon-perovskite interface continues to hinder practical efficiency limits. In this study, we introduce a gradient-doped mixed-halide perovskite layer backed by a novel self-assembling monolayer.",
    journal: "Renewable Energy Repository",
    year: 2025,
    category: "Materials Science",
    keywords: ["Perovskite Photovoltaics", "Tandem Solar Cells"],
    researchType: "Applied Research",
    doi: "10.1002/aenm.202500124",
    campus: "Las Piñas",
    fullText: `RECONSTRUCTING Photovoltaic BOUNDARIES
Silicon-only cells are approaching their maximum thermodynamic efficiency limit of ~29.4% (the Shockley-Queisser limit). Tandem stacks circumvent this by allocating high-energy photon capture to a perovskite top cell.

INTERFACE TREATMENT RESEARCH
A major challenge lies in the radical physical lattice mismatch between the organic-inorganic top layer and the monocrystalline silicon emitter.

EXPERIMENTAL FABRICATION
Films were spin-coated in nitrogen-controlled gloveboxes. Our treatment utilized specialized phosphonic-acid molecules forming a perfect 2D crystalline layer.

STABILITY & PERFORMANCE METRICS
Under continuous indoor solar simulators, devices maintained stable voltage plateaus, with open-circuit voltage reaching a record 1.94V. External Quantum Efficiency (EQE) curves confirmed optimized photon responses down to 350nm.`
  },
  {
    id: "paper-06",
    title: "Macroeconomic Imbalances of Carbon Border Adjustment Mechanisms: A DSGE Analysis of Global Trade Flows",
    authors: ["Professor Jean-Luc Girard", "Isabella Rossi"],
    authorType: "Learners",
    abstract: "The implementation of the European Union's Carbon Border Adjustment Mechanism (CBAM) has introduced geopolitical and fiscal friction into global supply chain economics. We construct a multi-region Dynamic Stochastic General Equilibrium (DSGE) model to evaluate the macroeconomic imbalances and welfare effects induced by localized carbon taxes.",
    journal: "ESS Economic Review",
    year: 2024,
    category: "Economics",
    keywords: ["Climate Policy", "Dynamic Stochastic General Equilibrium", "Emerging Markets"],
    researchType: "Action Research",
    doi: "10.1016/j.jeem.2024.102890",
    campus: "Cavite",
    fullText: `POLITICAL & ENVIRONMENTAL DIMENSIONS OF CBAM
Tariff levies based on carbon density seek to level the international playing field. However, developing nations assert that such measures act as modern eco-protectionism.

MATHEMATICAL DSGE FORMULATION
We formalize a two-bloc system: the taxing import block and the exporting resource block. The households maximize lifetime utility while firms choose optimal factor inputs under carbon pricing schedules.

SIMULATION RESULTS
We found that structural carbon penalties significantly curb regional carbon emissions but raise domestic import prices in Western nations. Exporters who fail to rapidly scale clean electricity networks face deep capital outflows and trade surplus depletion.

ALTERNATIVE RESOLUTIONS
Re-allocating visual tariff collection revenues toward supporting green infrastructure in emerging economies resolves the structural imbalances, resulting in a Pareto-superior international equilibrium.`
  }
];
