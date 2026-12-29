import type { GraphNode } from '../types/graph';

export interface OemEntry {
  id: string;
  name: string;
  category:
    | 'Bottling Line OEM'
    | 'PET Preform & Injection OEM'
    | 'Water Treatment & Membrane OEM'
    | 'Compressed Air & Utility OEM'
    | 'Pumps & Hygienic Process OEM'
    | 'Automation & PLC/SCADA OEM'
    | 'Instrumentation & Vision OEM'
    | 'Drives, Motors & Mechanical OEM'
    | 'Laboratory & Metrology OEM'
    | 'Indonesian Engineering / Integrator';
  country: string;
  website: string;
  productFamilies: string[];
  applications: string[];
  targetProcessIds: string[];
  verificationNote?: string;
}

const NOTE = 'Configurable reference catalog entry only — NOT a claim of physical installation at the fictional factory. Verify exact model numbers against OEM documentation before procurement.';

export const OEM_REGISTRY: OemEntry[] = [
  // Bottling Line OEMs
  { id: 'OEM-KRONES', name: 'Krones AG', category: 'Bottling Line OEM', country: 'Germany', website: 'https://www.krones.com', productFamilies: ['Contiform stretch blow molder', 'Modulfill filler family', 'ErgoBloc integrated line', 'Contiroll labeler'], applications: ['Integrated PET bottling lines', 'Blow-fill-cap monoblocks', 'Labeling & palletizing'], targetProcessIds: ['PROC-BLW', 'PROC-FIL', 'PROC-LBL'] },
  { id: 'OEM-SIDEL', name: 'Sidel', category: 'Bottling Line OEM', country: 'France / Switzerland', website: 'https://www.sidel.com', productFamilies: ['Matrix blower & filler', 'Combi blow-fill-cap', 'EvoDECO labeler'], applications: ['High-speed PET water lines', 'Lightweighting', 'Secondary packaging'], targetProcessIds: ['PROC-BLW', 'PROC-FIL'] },
  { id: 'OEM-KHS', name: 'KHS GmbH', category: 'Bottling Line OEM', country: 'Germany', website: 'https://www.khs.com', productFamilies: ['InnoPET Blomax', 'Innofill PET', 'Innopack shrink/case'], applications: ['PET stretch blow molding', 'Gravity/volumetric filling', 'End-of-line packaging'], targetProcessIds: ['PROC-BLW', 'PROC-FIL', 'PROC-PKG'] },
  { id: 'OEM-SACMI', name: 'SACMI', category: 'Bottling Line OEM', country: 'Italy', website: 'https://www.sacmi.com', productFamilies: ['CCM cap compression', 'CHS capping turrets', 'PVS vision inspection'], applications: ['HDPE closure manufacturing ref', 'Closure vision inspection', 'Labeling'], targetProcessIds: ['PROC-CAP', 'PROC-FIL'] },
  { id: 'OEM-SMI', name: 'SMI Group', category: 'Bottling Line OEM', country: 'Italy', website: 'https://www.smigroup.it', productFamilies: ['EBS Ergon blower', 'ECOBLOC integrated', 'SK shrink wrapper'], applications: ['Compact PET lines', 'Shrink wrapping & case packing'], targetProcessIds: ['PROC-BLW', 'PROC-PKG'] },
  { id: 'OEM-NEWAMSTAR', name: 'Newamstar', category: 'Bottling Line OEM', country: 'China', website: 'https://www.newamstar.com', productFamilies: ['Blow-fill-cap combiblock', 'PET filling lines', 'Smart warehousing ref'], applications: ['Asian FMCG water lines', 'Automated palletizing'], targetProcessIds: ['PROC-FIL', 'PROC-PAL'] },
  { id: 'OEM-TECHLONG', name: 'Tech-Long', category: 'Bottling Line OEM', country: 'China', website: 'https://www.tech-long.com', productFamilies: ['Rotary blow molder', 'Water filling monoblock', '5-gallon/19L line'], applications: ['High-speed PET & 19L returnable gallon lines'], targetProcessIds: ['PROC-FIL', 'PROC-GAL'] },
  { id: 'OEM-EKTAM', name: 'EKTAM', category: 'Bottling Line OEM', country: 'Turkey', website: 'https://www.ektam.com', productFamilies: ['Water rinsing-filling-capping', 'Barrel/gallon lines'], applications: ['Mid-to-high speed water bottling'], targetProcessIds: ['PROC-FIL', 'PROC-GAL'] },
  { id: 'OEM-SIPA', name: 'SIPA', category: 'PET Preform & Injection OEM', country: 'Italy', website: 'https://www.sipasolutions.com', productFamilies: ['XFORM preform systems', 'SFL linear blower', 'Syncro Bloc'], applications: ['PET preform & bottle systems'], targetProcessIds: ['PROC-PREF', 'PROC-BLW'] },

  // PET Preform & Injection / Handling OEMs
  { id: 'OEM-HUSKY', name: 'Husky Technologies', category: 'PET Preform & Injection OEM', country: 'Canada', website: 'https://www.husky.co', productFamilies: ['HyPET preform injection family', 'Hot runner systems'], applications: ['Upstream PET preform supply-chain reference'], targetProcessIds: ['PROC-PREF'] },
  { id: 'OEM-NISSEI', name: 'Nissei ASB', category: 'PET Preform & Injection OEM', country: 'Japan', website: 'https://www.nisseiasb.co.jp', productFamilies: ['One-stage injection stretch blow'], applications: ['Specialty container & wide-mouth PET'], targetProcessIds: ['PROC-PREF', 'PROC-BLW'] },
  { id: 'OEM-AOKI', name: 'Aoki Technical Laboratory', category: 'PET Preform & Injection OEM', country: 'Japan', website: 'https://www.aokitech.co.jp', productFamilies: ['Direct-heatcon ISBM family'], applications: ['Compact PET container molding'], targetProcessIds: ['PROC-PREF'] },
  { id: 'OEM-NETSTAL', name: 'Netstal', category: 'PET Preform & Injection OEM', country: 'Switzerland', website: 'https://www.netstal.com', productFamilies: ['PET-LINE injection systems'], applications: ['High-output preform molding reference'], targetProcessIds: ['PROC-PREF'] },
  { id: 'OEM-ENGEL', name: 'ENGEL', category: 'PET Preform & Injection OEM', country: 'Austria', website: 'https://www.engelglobal.com', productFamilies: ['e-motion / duo injection systems'], applications: ['Preform & cap molding reference'], targetProcessIds: ['PROC-PREF'] },
  { id: 'OEM-ARBURG', name: 'ARBURG', category: 'PET Preform & Injection OEM', country: 'Germany', website: 'https://www.arburg.com', productFamilies: ['ALLROUNDER injection systems'], applications: ['Precision cap & lab mold ref'], targetProcessIds: ['PROC-PREF'] },
  { id: 'OEM-PIOVAN', name: 'Piovan Group', category: 'PET Preform & Injection OEM', country: 'Italy', website: 'https://www.piovan.com', productFamilies: ['Resin desiccant dryers', 'Material conveying', 'Chillers'], applications: ['Preform drying, conveying & mold cooling'], targetProcessIds: ['PROC-PREF', 'PROC-BLW'] },
  { id: 'OEM-MOTAN', name: 'motan', category: 'PET Preform & Injection OEM', country: 'Germany', website: 'https://www.motan.com', productFamilies: ['Drying, dosing & conveying modules'], applications: ['Polymer handling reference'], targetProcessIds: ['PROC-PREF'] },

  // Water Treatment & Membrane OEMs
  { id: 'OEM-VEOLIA', name: 'Veolia Water Technologies', category: 'Water Treatment & Membrane OEM', country: 'France', website: 'https://www.veoliawatertechnologies.com', productFamilies: ['RO/UF skids', 'Multimedia filtration', 'Wastewater systems'], applications: ['Industrial water treatment & effluent recovery'], targetProcessIds: ['PROC-WT-PRET', 'PROC-WT-RO', 'PROC-WWTP'] },
  { id: 'OEM-DUPONT', name: 'DuPont Water Solutions', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.dupont.com/water.html', productFamilies: ['FilmTec RO membranes (reference family)'], applications: ['Spiral-wound RO brackish/potable water'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-TORAY', name: 'Toray Membrane', category: 'Water Treatment & Membrane OEM', country: 'Japan', website: 'https://www.water.toray', productFamilies: ['TM spiral-wound RO/UF elements'], applications: ['RO desalination & beverage water'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-HYDRA', name: 'Hydranautics (Nitto)', category: 'Water Treatment & Membrane OEM', country: 'USA / Japan', website: 'https://membranes.com', productFamilies: ['ESPA / CPA RO membrane families'], applications: ['Low-energy potable RO'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-LGWS', name: 'LG Water Solutions', category: 'Water Treatment & Membrane OEM', country: 'South Korea', website: 'https://www.lgwatersolutions.com', productFamilies: ['NanoH2O brackish RO elements'], applications: ['High-rejection RO membranes'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-KOCH', name: 'Kovalus / Koch Separation', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.kovalus.com', productFamilies: ['UF / RO hygienic membrane modules'], applications: ['Sanitary filtration'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-PALL', name: 'Pall Corporation', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.pall.com', productFamilies: ['Sanitary cartridge filters', 'Vent & gas filtration'], applications: ['Final microbial cartridge filtration'], targetProcessIds: ['PROC-WT-PRET', 'PROC-WT-POST'] },
  { id: 'OEM-PENTAIR', name: 'Pentair', category: 'Water Treatment & Membrane OEM', country: 'USA / UK', website: 'https://www.pentair.com', productFamilies: ['Codeline pressure vessels', 'X-Flow UF'], applications: ['RO membrane housings & pretreatment'], targetProcessIds: ['PROC-WT-RO'] },
  { id: 'OEM-XYLEM', name: 'Xylem (Wedeco / Lowara)', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.xylem.com', productFamilies: ['UV disinfection reactors', 'Ozone generators', 'Pumps'], applications: ['UV & ozone post-treatment disinfection'], targetProcessIds: ['PROC-WT-POST', 'PROC-WT-INT'] },
  { id: 'OEM-PARKER', name: 'Parker Hannifin', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.parker.com', productFamilies: ['Sterile air/gas filters', 'Pneumatics & hoses'], applications: ['Compressed air & sterile venting'], targetProcessIds: ['PROC-WT-POST', 'PROC-AIR'] },
  { id: 'OEM-DONALDSON', name: 'Donaldson', category: 'Water Treatment & Membrane OEM', country: 'USA', website: 'https://www.donaldson.com', productFamilies: ['Process air & culinary steam filters'], applications: ['Air quality & sterile filtration'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-EATON', name: 'Eaton', category: 'Water Treatment & Membrane OEM', country: 'Ireland / USA', website: 'https://www.eaton.com', productFamilies: ['Bag/cartridge filtration', 'Electrical switchgear'], applications: ['Pretreatment filtration & LV/MV power'], targetProcessIds: ['PROC-WT-PRET', 'PROC-PWR'] },

  // Pumps & Hygienic Process OEMs
  { id: 'OEM-GEA', name: 'GEA Group', category: 'Pumps & Hygienic Process OEM', country: 'Germany', website: 'https://www.gea.com', productFamilies: ['Hygienic centrifugal pumps', 'CIP skids', 'Aseptic valves'], applications: ['Sanitary fluid transfer & CIP'], targetProcessIds: ['PROC-CIP', 'PROC-FIL'] },
  { id: 'OEM-ALFALAVAL', name: 'Alfa Laval', category: 'Pumps & Hygienic Process OEM', country: 'Sweden', website: 'https://www.alfalaval.com', productFamilies: ['LKH/SCPP hygienic pumps', 'Plate heat exchangers', 'Mixproof valves'], applications: ['Hygienic water loops, CIP & cooling'], targetProcessIds: ['PROC-WT-POST', 'PROC-CIP'] },
  { id: 'OEM-SPX', name: 'SPX FLOW (APV / Waukesha)', category: 'Pumps & Hygienic Process OEM', country: 'USA', website: 'https://www.spxflow.com', productFamilies: ['Sanitary valves', 'Positive displacement pumps'], applications: ['Hygienic processing & dosing'], targetProcessIds: ['PROC-CIP', 'PROC-WT-POST'] },
  { id: 'OEM-GRUNDFOS', name: 'Grundfos', category: 'Pumps & Hygienic Process OEM', country: 'Denmark', website: 'https://www.grundfos.com', productFamilies: ['CR vertical multistage pumps', 'Dosing pumps', 'Submersible borewell'], applications: ['RO feed, booster & chemical dosing'], targetProcessIds: ['PROC-WT-INT', 'PROC-WT-RO'] },
  { id: 'OEM-KSB', name: 'KSB', category: 'Pumps & Hygienic Process OEM', country: 'Germany', website: 'https://www.ksb.com', productFamilies: ['Centrifugal water pumps', 'Gate/butterfly valves'], applications: ['Raw water, cooling & wastewater'], targetProcessIds: ['PROC-WT-INT', 'PROC-WWTP'] },
  { id: 'OEM-SULZER', name: 'Sulzer', category: 'Pumps & Hygienic Process OEM', country: 'Switzerland', website: 'https://www.sulzer.com', productFamilies: ['High-pressure multistage pumps', 'Submersible dewatering'], applications: ['RO high-pressure pumping & WWTP'], targetProcessIds: ['PROC-WT-RO', 'PROC-WWTP'] },
  { id: 'OEM-WILO', name: 'Wilo', category: 'Pumps & Hygienic Process OEM', country: 'Germany', website: 'https://wilo.com', productFamilies: ['HVAC/chilled-water & booster pumps'], applications: ['Cooling loop circulation'], targetProcessIds: ['PROC-COOL'] },

  // Compressed Air & Utilities OEMs
  { id: 'OEM-ATLAS', name: 'Atlas Copco', category: 'Compressed Air & Utility OEM', country: 'Sweden / Belgium', website: 'https://www.atlascopco.com', productFamilies: ['Oil-free screw compressors', '40-bar PET booster compressors', 'Adsorption dryers'], applications: ['Blow molding HP air & cleanroom LP air'], targetProcessIds: ['PROC-AIR', 'PROC-BLW'] },
  { id: 'OEM-IR', name: 'Ingersoll Rand', category: 'Compressed Air & Utility OEM', country: 'USA', website: 'https://www.ingersollrand.com', productFamilies: ['Rotary screw & oil-free air systems'], applications: ['Utility compressed air'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-KAESER', name: 'Kaeser Kompressoren', category: 'Compressed Air & Utility OEM', country: 'Germany', website: 'https://www.kaeser.com', productFamilies: ['Rotary screw', 'PET booster stations', 'Air management controllers'], applications: ['Low/high-pressure plant air'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-BOGE', name: 'BOGE', category: 'Compressed Air & Utility OEM', country: 'Germany', website: 'https://www.boge.com', productFamilies: ['Oil-free screw & piston compressors'], applications: ['Beverage plant air supply'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-GD', name: 'Gardner Denver', category: 'Compressed Air & Utility OEM', country: 'USA', website: 'https://www.gardnerdenver.com', productFamilies: ['Industrial air compressors & blowers'], applications: ['Air conveying & WWTP aeration'], targetProcessIds: ['PROC-AIR', 'PROC-WWTP'] },
  { id: 'OEM-COMPAIR', name: 'CompAir', category: 'Compressed Air & Utility OEM', country: 'UK / Germany', website: 'https://www.compair.com', productFamilies: ['Oil-free & lubricated screw series'], applications: ['Plant utility air'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-FUSHENG', name: 'Fusheng', category: 'Compressed Air & Utility OEM', country: 'Taiwan', website: 'https://www.fusheng.com', productFamilies: ['Rotary screw & reciprocating compressors'], applications: ['ASEAN industrial air utility'], targetProcessIds: ['PROC-AIR'] },

  // Automation, PLC & SCADA OEMs
  { id: 'OEM-SIEMENS', name: 'Siemens', category: 'Automation & PLC/SCADA OEM', country: 'Germany', website: 'https://www.siemens.com', productFamilies: ['SIMATIC S7-1200 / S7-1500', 'ET 200 remote I/O', 'WinCC SCADA', 'SINAMICS VFDs'], applications: ['Plant PLC, SCADA, MCC & power automation'], targetProcessIds: ['PROC-WT-RO', 'PROC-FIL', 'PROC-PWR'] },
  { id: 'OEM-ROCKWELL', name: 'Rockwell Automation', category: 'Automation & PLC/SCADA OEM', country: 'USA', website: 'https://www.rockwellautomation.com', productFamilies: ['ControlLogix', 'CompactLogix', 'POINT I/O', 'FactoryTalk View'], applications: ['Packaging line control & MES integration'], targetProcessIds: ['PROC-FIL', 'PROC-PKG'] },
  { id: 'OEM-SCHNEIDER', name: 'Schneider Electric', category: 'Automation & PLC/SCADA OEM', country: 'France', website: 'https://www.se.com', productFamilies: ['Modicon M221/M241/M340/M580', 'EcoStruxure', 'PowerLogic meters'], applications: ['Electrical distribution, EMS & process control'], targetProcessIds: ['PROC-PWR', 'PROC-WT-PRET'] },
  { id: 'OEM-ABB', name: 'ABB', category: 'Automation & PLC/SCADA OEM', country: 'Switzerland / Sweden', website: 'https://new.abb.com', productFamilies: ['AC500 PLC', 'ACS VFDs', 'MV/LV switchgear', 'Palletizing robots'], applications: ['Motors, drives, power & robotic palletizing'], targetProcessIds: ['PROC-PAL', 'PROC-PWR'] },
  { id: 'OEM-MITSUBISHI', name: 'Mitsubishi Electric', category: 'Automation & PLC/SCADA OEM', country: 'Japan', website: 'https://www.mitsubishielectric.com', productFamilies: ['MELSEC iQ-F / iQ-R', 'GOT HMI', 'FREQROL drives'], applications: ['High-speed machine control & motion'], targetProcessIds: ['PROC-LBL', 'PROC-PKG'] },
  { id: 'OEM-OMRON', name: 'Omron', category: 'Automation & PLC/SCADA OEM', country: 'Japan', website: 'https://www.omron.com', productFamilies: ['NX/NJ controllers', 'Sysmac Studio', 'Photoelectric & safety'], applications: ['Line inspection, vision & servo sync'], targetProcessIds: ['PROC-CAP', 'PROC-LBL'] },
  { id: 'OEM-HONEYWELL', name: 'Honeywell Process Solutions', category: 'Automation & PLC/SCADA OEM', country: 'USA', website: 'https://process.honeywell.com', productFamilies: ['Experion PKS (ref)', 'Safety & gas detectors'], applications: ['Area ozone detection & process control'], targetProcessIds: ['PROC-WT-POST'] },
  { id: 'OEM-YOKOGAWA', name: 'Yokogawa', category: 'Automation & PLC/SCADA OEM', country: 'Japan', website: 'https://www.yokogawa.com', productFamilies: ['CENTUM / FAST/TOOLS (ref)', 'pH/conductivity analyzers', 'EJX transmitters'], applications: ['Water process instrumentation & control'], targetProcessIds: ['PROC-WT-RO', 'PROC-WT-POST'] },
  { id: 'OEM-EMERSON', name: 'Emerson (Rosemount / DeltaV)', category: 'Automation & PLC/SCADA OEM', country: 'USA', website: 'https://www.emerson.com', productFamilies: ['Rosemount pressure/flow/level', 'DeltaV / PACSystems (ref)'], applications: ['Process transmitters & hygienic control'], targetProcessIds: ['PROC-WT-RO', 'PROC-FIL'] },

  // Instrumentation, Sensors, Vision & Pneumatics OEMs
  { id: 'OEM-EH', name: 'Endress+Hauser', category: 'Instrumentation & Vision OEM', country: 'Switzerland', website: 'https://www.endress.com', productFamilies: ['Promag electromagnetic flow', 'Cerabar pressure', 'Liquiline analyzers'], applications: ['Water flow, tank level, pH/conductivity/turbidity'], targetProcessIds: ['PROC-WT-INT', 'PROC-WT-RO', 'PROC-CIP'] },
  { id: 'OEM-KROHNE', name: 'KROHNE', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://krohne.com', productFamilies: ['Electromagnetic & Coriolis flowmeters'], applications: ['Flow metering & mass balance'], targetProcessIds: ['PROC-WT-INT', 'PROC-FIL'] },
  { id: 'OEM-VEGA', name: 'VEGA', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.vega.com', productFamilies: ['VEGAPULS radar level', 'Hydrostatic pressure'], applications: ['Raw/treated tank level'], targetProcessIds: ['PROC-WT-INT', 'PROC-WT-POST'] },
  { id: 'OEM-WIKA', name: 'WIKA', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.wika.com', productFamilies: ['Sanitary pressure gauges', 'Differential pressure', 'RTDs'], applications: ['Filter dP, filler pressure & metrology'], targetProcessIds: ['PROC-WT-PRET', 'PROC-FIL'] },
  { id: 'OEM-KEYENCE', name: 'Keyence', category: 'Instrumentation & Vision OEM', country: 'Japan', website: 'https://www.keyence.com', productFamilies: ['Machine vision cameras', 'Laser displacement', 'Barcode readers'], applications: ['Cap/neck/label inspection & coding verification'], targetProcessIds: ['PROC-CAP', 'PROC-LBL'] },
  { id: 'OEM-SICK', name: 'SICK', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.sick.com', productFamilies: ['Safety light curtains', 'Photoelectric sensors', 'Encoders'], applications: ['Line guarding, accumulation & barcode reading'], targetProcessIds: ['PROC-FIL', 'PROC-PAL'] },
  { id: 'OEM-IFM', name: 'ifm electronic', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.ifm.com', productFamilies: ['IO-Link vibration/temp sensors', 'Inductive proximity', 'Flow monitors'], applications: ['Condition monitoring & hygienic loop sensors'], targetProcessIds: ['PROC-WT-RO', 'PROC-PAL'] },
  { id: 'OEM-BALLUFF', name: 'Balluff', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.balluff.com', productFamilies: ['IO-Link masters', 'RFID pallet/mold ID', 'Inductive sensors'], applications: ['Mold identification & smart I/O'], targetProcessIds: ['PROC-BLW', 'PROC-PAL'] },
  { id: 'OEM-PF', name: 'Pepperl+Fuchs', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.pepperl-fuchs.com', productFamilies: ['Ultrasonic/photoelectric sensors', 'Interface barriers'], applications: ['Conveyor detection & signal isolation'], targetProcessIds: ['PROC-FIL', 'PROC-PKG'] },
  { id: 'OEM-BANNER', name: 'Banner Engineering', category: 'Instrumentation & Vision OEM', country: 'USA', website: 'https://www.bannerengineering.com', productFamilies: ['Presence sensors', 'Stack lights', 'Wireless vibration nodes'], applications: ['Machine state & condition telemetry'], targetProcessIds: ['PROC-FIL', 'PROC-PKG'] },
  { id: 'OEM-FESTO', name: 'Festo', category: 'Instrumentation & Vision OEM', country: 'Germany', website: 'https://www.festo.com', productFamilies: ['Pneumatic actuators', 'Valve terminals', 'FRL units'], applications: ['Bottle rejectors, diverters & grippers'], targetProcessIds: ['PROC-FIL', 'PROC-PKG'] },
  { id: 'OEM-SMC', name: 'SMC Corporation', category: 'Instrumentation & Vision OEM', country: 'Japan', website: 'https://www.smcworld.com', productFamilies: ['Air cylinders', 'Pressure regulators', 'Air prep'], applications: ['High-cycle packaging pneumatics'], targetProcessIds: ['PROC-CAP', 'PROC-PKG'] },

  // Drives, Motors, Bearings & Test Tools
  { id: 'OEM-DANFOSS', name: 'Danfoss', category: 'Drives, Motors & Mechanical OEM', country: 'Denmark', website: 'https://www.danfoss.com', productFamilies: ['VLT AutomationDrive VFDs', 'Refrigeration controls'], applications: ['Pump/conveyor speed control & chiller valves'], targetProcessIds: ['PROC-WT-RO', 'PROC-COOL'] },
  { id: 'OEM-SEW', name: 'SEW-EURODRIVE', category: 'Drives, Motors & Mechanical OEM', country: 'Germany', website: 'https://www.sew-eurodrive.com', productFamilies: ['MOVIMOT / gearmotors', 'Servo drives'], applications: ['Bottle conveyors, palletizers & labelers'], targetProcessIds: ['PROC-FIL', 'PROC-PAL'] },
  { id: 'OEM-BONFIGLIOLI', name: 'Bonfiglioli', category: 'Drives, Motors & Mechanical OEM', country: 'Italy', website: 'https://www.bonfiglioli.com', productFamilies: ['Helical/bevel gearboxes', 'Inverters'], applications: ['Conveyor & mixer drives'], targetProcessIds: ['PROC-PKG'] },
  { id: 'OEM-NORD', name: 'NORD Drivesystems', category: 'Drives, Motors & Mechanical OEM', country: 'Germany', website: 'https://www.nord.com', productFamilies: ['Washdown geared motors'], applications: ['Wet-zone bottling conveyors'], targetProcessIds: ['PROC-FIL', 'PROC-GAL'] },
  { id: 'OEM-WEG', name: 'WEG', category: 'Drives, Motors & Mechanical OEM', country: 'Brazil', website: 'https://www.weg.net', productFamilies: ['W22 industrial motors', 'Transformers & VFDs'], applications: ['Pump & compressor prime movers'], targetProcessIds: ['PROC-WT-RO', 'PROC-AIR'] },
  { id: 'OEM-NIDEC', name: 'Nidec (Control Techniques)', category: 'Drives, Motors & Mechanical OEM', country: 'Japan', website: 'https://www.nidec.com', productFamilies: ['Industrial motors & AC drives'], applications: ['Line motion & HVAC fans'], targetProcessIds: ['PROC-COOL', 'PROC-PKG'] },
  { id: 'OEM-FLENDER', name: 'Flender', category: 'Drives, Motors & Mechanical OEM', country: 'Germany', website: 'https://www.flender.com', productFamilies: ['Couplings & heavy gear units'], applications: ['Power transmission assemblies'], targetProcessIds: ['PROC-WT-RO', 'PROC-PAL'] },
  { id: 'OEM-SKF', name: 'SKF', category: 'Drives, Motors & Mechanical OEM', country: 'Sweden', website: 'https://www.skf.com', productFamilies: ['Food-grade bearings', 'Seals', 'Condition monitoring'], applications: ['Rotary equipment bearings & vibration PdM'], targetProcessIds: ['PROC-FIL', 'PROC-WT-RO'] },
  { id: 'OEM-SCHAEFFLER', name: 'Schaeffler (FAG / INA)', category: 'Drives, Motors & Mechanical OEM', country: 'Germany', website: 'https://www.schaeffler.com', productFamilies: ['Rolling bearings', 'Linear guides'], applications: ['Blow mold & palletizer mechanics'], targetProcessIds: ['PROC-BLW', 'PROC-PAL'] },
  { id: 'OEM-TIMKEN', name: 'Timken', category: 'Drives, Motors & Mechanical OEM', country: 'USA', website: 'https://www.timken.com', productFamilies: ['Tapered roller bearings', 'Belts'], applications: ['Compressor & heavy drivetrain support'], targetProcessIds: ['PROC-AIR'] },
  { id: 'OEM-NSK', name: 'NSK', category: 'Drives, Motors & Mechanical OEM', country: 'Japan', website: 'https://www.nsk.com', productFamilies: ['Precision ball bearings'], applications: ['High-speed motors & rotary turrets'], targetProcessIds: ['PROC-FIL'] },
  { id: 'OEM-NTN', name: 'NTN', category: 'Drives, Motors & Mechanical OEM', country: 'Japan', website: 'https://www.ntnglobal.com', productFamilies: ['Housed bearing units (food grade)'], applications: ['Bottle conveyor rollers'], targetProcessIds: ['PROC-PKG'] },

  // Lab, Metrology & Electrical Test OEMs
  { id: 'OEM-MT', name: 'Mettler Toledo', category: 'Laboratory & Metrology OEM', country: 'Switzerland', website: 'https://www.mt.com', productFamilies: ['Analytical balances', 'Checkweighers', 'Thornton water analytics'], applications: ['Lab weighing, fill-weight check & conductivity'], targetProcessIds: ['PROC-LAB', 'PROC-FIL'] },
  { id: 'OEM-SARTORIUS', name: 'Sartorius', category: 'Laboratory & Metrology OEM', country: 'Germany', website: 'https://www.sartorius.com', productFamilies: ['Microbiology membrane filtration', 'Lab balances'], applications: ['CFU filtration & lab prep'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-ANTON', name: 'Anton Paar', category: 'Laboratory & Metrology OEM', country: 'Austria', website: 'https://www.anton-paar.com', productFamilies: ['Density/TDS & beverage analyzers'], applications: ['Physical water quality testing'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-HACH', name: 'Hach', category: 'Laboratory & Metrology OEM', country: 'USA', website: 'https://www.hach.com', productFamilies: ['Turbidity meters', 'Ozone/chlorine DPD kits', 'Spectrophotometers'], applications: ['Online/bench water disinfection verification'], targetProcessIds: ['PROC-LAB', 'PROC-WT-POST'] },
  { id: 'OEM-THERMO', name: 'Thermo Fisher Scientific', category: 'Laboratory & Metrology OEM', country: 'USA', website: 'https://www.thermofisher.com', productFamilies: ['Incubators', 'Spectrophotometers', 'Autoclaves ref'], applications: ['Microbiology & chemistry lab suite'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-MERCK', name: 'Merck KGaA (Millipore)', category: 'Laboratory & Metrology OEM', country: 'Germany', website: 'https://www.sigmaaldrich.com', productFamilies: ['Culture media', 'Test strips', 'Reagents'], applications: ['Consumables for SNI micro/chem checks'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-SHIMADZU', name: 'Shimadzu', category: 'Laboratory & Metrology OEM', country: 'Japan', website: 'https://www.shimadzu.com', productFamilies: ['TOC analyzers', 'Ion/liquid chromatography ref'], applications: ['External/reference trace contaminant check'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-AGILENT', name: 'Agilent Technologies', category: 'Laboratory & Metrology OEM', country: 'USA', website: 'https://www.agilent.com', productFamilies: ['Chromatography & ICP-MS ref'], applications: ['Trace mineral & contaminant verification'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-BRUKER', name: 'Bruker', category: 'Laboratory & Metrology OEM', country: 'USA / Germany', website: 'https://www.bruker.com', productFamilies: ['FTIR polymer verification ref'], applications: ['PET resin & contaminant spectroscopy'], targetProcessIds: ['PROC-LAB', 'PROC-PREF'] },
  { id: 'OEM-HBM', name: 'HBK (HBM)', category: 'Laboratory & Metrology OEM', country: 'Germany', website: 'https://www.hbm.com', productFamilies: ['Load cells & torque transducers'], applications: ['Cap torque & top-load lab rigs'], targetProcessIds: ['PROC-LAB', 'PROC-CAP'] },
  { id: 'OEM-FLUKE', name: 'Fluke', category: 'Laboratory & Metrology OEM', country: 'USA', website: 'https://www.fluke.com', productFamilies: ['Thermal imagers', 'Vibration pens', 'Loop calibrators'], applications: ['PdM & I&C troubleshooting'], targetProcessIds: ['PROC-PWR', 'PROC-WT-RO'] },
  { id: 'OEM-MEGGER', name: 'Megger', category: 'Laboratory & Metrology OEM', country: 'UK', website: 'https://www.megger.com', productFamilies: ['Insulation resistance testers'], applications: ['Motor & transformer electrical diagnostics'], targetProcessIds: ['PROC-PWR'] },
  { id: 'OEM-HIOKI', name: 'Hioki', category: 'Laboratory & Metrology OEM', country: 'Japan', website: 'https://www.hioki.com', productFamilies: ['Power quality analyzers', 'Clamp meters'], applications: ['Harmonics & energy audits'], targetProcessIds: ['PROC-PWR'] },
  { id: 'OEM-TESTO', name: 'Testo', category: 'Laboratory & Metrology OEM', country: 'Germany', website: 'https://www.testo.com', productFamilies: ['Temp/humidity loggers', 'Differential manometers'], applications: ['HVAC & cleanroom validation'], targetProcessIds: ['PROC-COOL', 'PROC-FIL'] },
  { id: 'OEM-VAISALA', name: 'Vaisala', category: 'Laboratory & Metrology OEM', country: 'Finland', website: 'https://www.vaisala.com', productFamilies: ['Dew point & cleanroom RH transmitters'], applications: ['Compressed air dew point & warehouse RH'], targetProcessIds: ['PROC-AIR', 'PROC-PREF'] },

  // Indonesian Engineering, Distribution & Integration Reference Entries
  { id: 'OEM-ID-SYSINT', name: 'ID Ref: Local OT System Integrator Class', category: 'Indonesian Engineering / Integrator', country: 'Indonesia', website: '', productFamilies: ['PLC/SCADA panel build', 'OPC UA gateway deployment', 'Commissioning support'], applications: ['Vendor-neutral local integration category (verify authorized partner status before RFQ)'], targetProcessIds: ['PROC-WT-RO', 'PROC-FIL'] },
  { id: 'OEM-ID-EPC', name: 'ID Ref: Water Treatment EPC Contractor Class', category: 'Indonesian Engineering / Integrator', country: 'Indonesia', website: '', productFamilies: ['Sanitary SS316L piping fabrication', 'RO skid assembly', 'WWTP civil works'], applications: ['Turnkey water & effluent engineering category (verify local contractor credentials)'], targetProcessIds: ['PROC-WT-INT', 'PROC-WWTP'] },
  { id: 'OEM-ID-CAL', name: 'ID Ref: KAN-Accredited Calibration Lab Class', category: 'Indonesian Engineering / Integrator', country: 'Indonesia', website: '', productFamilies: ['Pressure, flow, mass, torque & temperature calibration'], applications: ['External metrology traceability reference (verify active KAN scope)'], targetProcessIds: ['PROC-LAB'] },
  { id: 'OEM-ID-DIST', name: 'ID Ref: Industrial Automation Distributor Class', category: 'Indonesian Engineering / Integrator', country: 'Indonesia', website: '', productFamilies: ['Sensors, VFDs, switchgear & pneumatic spares supply'], applications: ['Local MRO lead-time & stocking partner category'], targetProcessIds: ['PROC-PWR', 'PROC-AIR'] },
];

export function buildOemNodes(): GraphNode[] {
  return OEM_REGISTRY.map((o) => ({
    id: o.id,
    label: o.name,
    shortLabel: o.name.replace(' Corporation', '').replace(' Technologies', '').replace(' Water Solutions', ' Water'),
    nodeClass: 'oem',
    domain: 'oem_registry',
    parentId: 'DOM-OEM',
    depth: 2,
    provenance: 'configurable_reference',
    summary: `${o.category} (${o.country}). Reference catalog entry covering ${o.productFamilies.slice(0, 2).join(', ')}.`,
    meta: {
      oemCategory: o.category,
      country: o.country,
      website: o.website,
      productFamilies: o.productFamilies,
      verificationNote: NOTE,
      details: {
        'Catalog Category': o.category,
        'Country of Origin': o.country,
        'Applications': o.applications,
        'Installation Claim': 'None (Reference Catalog Entry Only)',
      },
    },
  }));
}
