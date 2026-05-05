// Product category → dynamic RFQ fields mapping
// Based on R&D of IndiaMART / B2B manufacturing requirements
export const PRODUCT_FIELD_MAP: Record<string, {
  label: string;
  fields: Array<{ key: string; label: string; type: 'text'|'number'|'select'|'multiselect'; options?: string[]; placeholder?: string; required?: boolean }>;
}> = {
  // ── Machined Parts ────────────────────────────────────────────────────────
  'CNC Machined Parts': {
    label: 'CNC Machined Parts',
    fields: [
      { key:'material', label:'Material', type:'select', options:['Aluminium','Stainless Steel','Mild Steel','Brass','Copper','Titanium','Plastic','Other'], required:true },
      { key:'tolerance', label:'Tolerance (mm)', type:'select', options:['±0.01','±0.05','±0.1','±0.5','Custom'] },
      { key:'surfaceFinish', label:'Surface Finish', type:'select', options:['As machined','Anodised','Chrome plated','Powder coated','Polished','None'] },
      { key:'drawingAvailable', label:'Drawing Available?', type:'select', options:['Yes - will share','No - need design help','Prototype stage'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 500', required:true },
    ]
  },
  // ── Tool Holders ─────────────────────────────────────────────────────────
  'Tool Holders (BT/CAT/HSK)': {
    label: 'Tool Holders',
    fields: [
      { key:'shankType', label:'Shank Type', type:'select', options:['BT30','BT40','BT50','CAT40','CAT50','HSK63A','HSK100A','SK40','Other'], required:true },
      { key:'toolType', label:'Tool Type', type:'select', options:['End Mill Holder','Face Mill Arbor','Collet Chuck','Drill Chuck','Shrink Fit','Boring Bar Holder','Tap Chuck'], required:true },
      { key:'gauge', label:'Gauge / Runout', type:'select', options:['≤3μ','≤5μ','≤8μ','Standard'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 50', required:true },
      { key:'brand', label:'Brand Preference', type:'select', options:['BIG-PLUS','Sandvik','Kennametal','ISCAR','Generic/Unbranded','Open'] },
    ]
  },
  // ── Sheet Metal ───────────────────────────────────────────────────────────
  'Sheet Metal Fabrication': {
    label: 'Sheet Metal Parts',
    fields: [
      { key:'material', label:'Material', type:'select', options:['Cold Rolled Steel','Hot Rolled Steel','Galvanised Steel','Stainless Steel 304','Stainless Steel 316','Aluminium','Copper'], required:true },
      { key:'thickness', label:'Thickness (mm)', type:'select', options:['0.5','0.8','1.0','1.5','2.0','2.5','3.0','4.0','5.0','6.0','Custom'] },
      { key:'processes', label:'Processes Required', type:'multiselect', options:['Laser Cutting','Punching','Bending','Welding','Powder Coating','Electro-plating','Assembly'] },
      { key:'quantity', label:'Quantity', type:'number', placeholder:'e.g. 200', required:true },
      { key:'drawingAvailable', label:'Drawing / DXF Available?', type:'select', options:['Yes','No - need design','Sample available'] },
    ]
  },
  // ── Injection Moulding ────────────────────────────────────────────────────
  'Injection Moulded Parts': {
    label: 'Injection Moulded Parts',
    fields: [
      { key:'material', label:'Plastic Material', type:'select', options:['ABS','PP','PE','PVC','Nylon PA6','Nylon PA66','PC','POM','HDPE','LDPE','TPU','TPE','Other'], required:true },
      { key:'colour', label:'Colour', type:'text', placeholder:'e.g. RAL 9003 White or Pantone 485 Red' },
      { key:'weight', label:'Part Weight (grams)', type:'number', placeholder:'Approximate weight per part' },
      { key:'mouldRequired', label:'Mould Status', type:'select', options:['New mould required','Existing mould - send to you','Mould design needed','Prototype only'], required:true },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 10000', required:true },
      { key:'finish', label:'Surface Finish', type:'select', options:['Gloss','Matte','Textured','As moulded'] },
    ]
  },
  // ── Water Bottles ─────────────────────────────────────────────────────────
  'Water Bottles / Containers': {
    label: 'Water Bottles / Containers',
    fields: [
      { key:'material', label:'Material', type:'select', options:['Stainless Steel','Plastic (BPA Free)','Aluminium','Borosilicate Glass','Copper','Tritan'], required:true },
      { key:'capacity', label:'Capacity (ml)', type:'select', options:['250ml','500ml','750ml','1000ml','1500ml','2000ml','Custom'], required:true },
      { key:'closure', label:'Closure Type', type:'select', options:['Screw Cap','Flip Top','Push Button','Straw Lid','Wide Mouth','Nozzle Cap'] },
      { key:'insulation', label:'Insulation', type:'select', options:['Single Wall','Double Wall Vacuum','None'] },
      { key:'customisation', label:'Customisation', type:'multiselect', options:['Logo Printing','Laser Engraving','Custom Colour','Custom Shape','Packaging'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 5000', required:true },
      { key:'certification', label:'Certification Required', type:'multiselect', options:['FDA Food Safe','BIS','ISO 9001','REACH','None'] },
    ]
  },
  // ── Castings ──────────────────────────────────────────────────────────────
  'Die Casting / Sand Casting': {
    label: 'Metal Castings',
    fields: [
      { key:'castingType', label:'Casting Process', type:'select', options:['Die Casting','Sand Casting','Investment Casting','Gravity Die Casting','Lost Foam Casting'], required:true },
      { key:'material', label:'Alloy / Metal', type:'select', options:['Aluminium ADC12','Zinc Zamak 3','Brass','Grey Cast Iron','Ductile Iron','Steel','Bronze'], required:true },
      { key:'partWeight', label:'Approximate Part Weight (kg)', type:'number', placeholder:'e.g. 0.5' },
      { key:'machiningRequired', label:'Machining After Casting', type:'select', options:['Yes - complete machining','Yes - partial','No'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 500', required:true },
    ]
  },
  // ── Fasteners ─────────────────────────────────────────────────────────────
  'Fasteners & Bolts': {
    label: 'Fasteners & Bolts',
    fields: [
      { key:'type', label:'Fastener Type', type:'select', options:['Hex Bolt','Socket Head Cap Screw','Stud Bolt','Nut','Washer','Self-tapping Screw','Anchor Bolt','Eye Bolt','Set Screw','Custom'], required:true },
      { key:'standard', label:'Standard', type:'select', options:['DIN','ISO','ASTM','BS','JIS','Custom'] },
      { key:'material', label:'Material', type:'select', options:['Carbon Steel Grade 8.8','Carbon Steel Grade 10.9','Stainless Steel A2','Stainless Steel A4','Alloy Steel','Brass','Nylon'] },
      { key:'size', label:'Size (M__)', type:'text', placeholder:'e.g. M8x30, M12x50' },
      { key:'finish', label:'Finish', type:'select', options:['Zinc Plated','Hot Dip Galvanised','Black Oxide','Plain','Nickel Plated','Stainless Natural'] },
      { key:'quantity', label:'Quantity (pcs or kg)', type:'number', placeholder:'e.g. 10000 pcs or 50 kg', required:true },
    ]
  },
  // ── PCB ───────────────────────────────────────────────────────────────────
  'PCB / Circuit Boards': {
    label: 'Printed Circuit Boards',
    fields: [
      { key:'boardType', label:'Board Type', type:'select', options:['Single Layer','Double Layer','4-Layer','6-Layer','8-Layer','Flex PCB','Rigid-Flex','HDI'], required:true },
      { key:'material', label:'Base Material', type:'select', options:['FR4 Standard','FR4 High Tg','Rogers','Aluminium (MCPCB)','PTFE','CEM1'] },
      { key:'copperWeight', label:'Copper Weight', type:'select', options:['1oz (35μm)','2oz (70μm)','3oz (105μm)','Custom'] },
      { key:'surfaceFinish', label:'Surface Finish', type:'select', options:['HASL (Lead)','HASL Lead-free','ENIG','OSP','ENEPIG','Immersion Silver','Immersion Tin'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 1000', required:true },
      { key:'gerberAvailable', label:'Gerber Files', type:'select', options:['Yes - will share','No - need design','Schematic only'] },
      { key:'assembly', label:'SMD Assembly Required?', type:'select', options:['Yes - full turnkey','Yes - partial','Board only - no assembly'] },
    ]
  },
  // ── Packaging ─────────────────────────────────────────────────────────────
  'Corrugated Boxes / Packaging': {
    label: 'Corrugated / Packaging',
    fields: [
      { key:'type', label:'Packaging Type', type:'select', options:['Corrugated Box','Mono Carton','Rigid Box','Flexible Pouch','BOPP Bag','Corrugated Sheet','Honeycomb Pad'], required:true },
      { key:'dimensions', label:'Dimensions (L×W×H mm)', type:'text', placeholder:'e.g. 300×200×150' },
      { key:'ply', label:'Corrugated Ply', type:'select', options:['3-Ply','5-Ply','7-Ply','Single Wall','Double Wall','N/A'] },
      { key:'printing', label:'Printing', type:'select', options:['No printing','1-colour flexo','2-colour flexo','4-colour offset','Digital','Pre-printed'] },
      { key:'quantity', label:'Quantity (pcs)', type:'number', placeholder:'e.g. 50000', required:true },
    ]
  },
  // ── Generic (fallback) ────────────────────────────────────────────────────
  'Generic / Other': {
    label: 'Other Product / Service',
    fields: [
      { key:'description', label:'Detailed Description', type:'text', placeholder:'Describe the product/service requirement in detail' },
      { key:'material', label:'Material / Grade (if applicable)', type:'text', placeholder:'e.g. Stainless Steel 304, ABS Plastic' },
      { key:'quantity', label:'Quantity & Unit', type:'text', placeholder:'e.g. 500 pcs, 100 kg, 50 metres', required:true },
      { key:'targetPrice', label:'Target Price per Unit (₹)', type:'number', placeholder:'Your budget per unit' },
      { key:'certifications', label:'Certifications Required', type:'text', placeholder:'e.g. ISO 9001, BIS, FDA' },
    ]
  },
};

export const PRODUCT_CATEGORIES = Object.keys(PRODUCT_FIELD_MAP);
