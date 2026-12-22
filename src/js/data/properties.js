import { CORRIDORS } from './corridors.js';

export const PROPERTY_TYPES = {
  VILLA_PLOT: 'villa-plot',
  GATED_COMMUNITY: 'gated-community',
  DTCP_APPROVED: 'dtcp-approved',
  RERA_REGISTERED: 'rera-registered',
  RESIDENTIAL_PLOT: 'residential-plot',
  HIGHWAY_FACING: 'highway-facing',
  PREMIUM_RESIDENTIAL: 'premium-residential',
  LAND_INVESTMENT: 'land-investment',
  FARM_LAND: 'farm-land',
  RESALE_HOME: 'resale-home',
};

export const PROPERTY_TYPE_LABELS = {
  'villa-plot': { en: 'Premium Villa Plots', ta: 'பிரீமியம் வில்லா மனைகள்' },
  'gated-community': { en: 'Gated Community Plots', ta: 'கேடட் கம்யூனிட்டி மனைகள்' },
  'dtcp-approved': { en: 'DTCP Approved Layouts', ta: 'DTCP அங்கீகார மனைப்பிரிவுகள்' },
  'rera-registered': { en: 'RERA Registered Projects', ta: 'RERA பதிவு செய்யப்பட்ட திட்டங்கள்' },
  'residential-plot': { en: 'Residential Investment Plots', ta: 'குடியிருப்பு முதலீட்டு மனைகள்' },
  'highway-facing': { en: 'Highway-Facing Properties', ta: 'நெடுஞ்சாலை முகப்பு சொத்துகள்' },
  'premium-residential': { en: 'Premium Residential Developments', ta: 'பிரீமியம் குடியிருப்பு திட்டங்கள்' },
  'land-investment': { en: 'Land Investment Opportunities', ta: 'நில முதலீட்டு வாய்ப்புகள்' },
  'farm-land': { en: 'Farm Lands', ta: 'விவசாய நிலங்கள்' },
  'resale-home': { en: 'House Finding & Resale', ta: 'வீடு & மறுவிற்பனை' },
};

export const PROXIMITY_LABELS = {
  'on-road': { en: 'On-Road', ta: 'நெடுஞ்சாலை ஒட்டியது' },
  'near-highway': { en: 'Near-Highway', ta: 'நெடுஞ்சாலை அருகில்' },
};

const GALLERY_POOL = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&fm=webp&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&fm=webp&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&fm=webp&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&fm=webp&q=80',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&fm=webp&q=80',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&fm=webp&q=80',
];

const CORRIDOR_CODES = {
  'trichy-chennai': 'CHN',
  'trichy-madurai': 'MDU',
  'trichy-dindigul': 'DGQ',
  'trichy-thanjavur': 'TJQ',
  'trichy-pudukkottai': 'PDK',
  'trichy-karur': 'KRR',
  'trichy-namakkal': 'NMK',
  'trichy-chidambaram': 'CDM',
};

const TYPE_SEQUENCE = [
  PROPERTY_TYPES.VILLA_PLOT,
  PROPERTY_TYPES.GATED_COMMUNITY,
  PROPERTY_TYPES.DTCP_APPROVED,
  PROPERTY_TYPES.RERA_REGISTERED,
  PROPERTY_TYPES.RESIDENTIAL_PLOT,
  PROPERTY_TYPES.HIGHWAY_FACING,
  PROPERTY_TYPES.PREMIUM_RESIDENTIAL,
  PROPERTY_TYPES.LAND_INVESTMENT,
];

function buildDraftShowcase() {
  const items = [];
  CORRIDORS.forEach((corridor) => {
    const count = corridor.id === 'trichy-chennai' ? 7 : 5;
    const code = CORRIDOR_CODES[corridor.id] || 'TRY';

    for (let i = 1; i <= count; i++) {
      const type = TYPE_SEQUENCE[(i - 1) % TYPE_SEQUENCE.length];
      const proximity = i % 2 === 1 ? 'on-road' : 'near-highway';
      const refId = `DHF-${code}-${String(i).padStart(3, '0')}`;
      const imgPrimary = GALLERY_POOL[(i - 1) % GALLERY_POOL.length];
      const imgSecondary = GALLERY_POOL[i % GALLERY_POOL.length];

      items.push({
        id: refId,
        refId,
        corridorId: corridor.id,
        corridorSlug: corridor.slug,
        propertyType: type,
        highwayProximity: proximity,
        status: 'draft', // Never published to live public website unless verified
        isDemo: true,
        featured: corridor.id === 'trichy-chennai' && i <= 3,
        title: {
          en: `${corridor.shortName.en} — ${PROPERTY_TYPE_LABELS[type].en} #${i}`,
          ta: `${corridor.shortName.ta} — ${PROPERTY_TYPE_LABELS[type].ta} #${i}`,
        },
        generalLocation: {
          en: `${corridor.name.en} Belt (Exact area shared on enquiry)`,
          ta: `${corridor.name.ta} பகுதி (விசாரணைக்குப் பிறகு பகிரப்படும்)`,
        },
        verifiedPrice: {
          en: 'Pending client verification',
          ta: 'சரிபார்ப்பு நிலுவையில்',
        },
        plotSizes: {
          en: 'Pending client verification',
          ta: 'சரிபார்ப்பு நிலுவையில்',
        },
        approvalInfo: {
          en: 'Approval details pending verification',
          ta: 'அங்கீகார விவரம் சரிபார்ப்பு நிலுவையில்',
        },
        amenities: {
          en: [
            'Internal road access (pending verification)',
            'Street lighting (pending verification)',
            'Gated entry provision (pending verification)',
            'Highway corridor connectivity',
          ],
          ta: [
            'உள் சாலை வசதி (சரிபார்ப்பு நிலுவையில்)',
            'தெரு விளக்குகள் (சரிபார்ப்பு நிலுவையில்)',
            'நுழைவாயில் பாதுகாப்பு (சரிபார்ப்பு நிலுவையில்)',
            'நெடுஞ்சாலை இணைப்பு',
          ],
        },
        images: [imgPrimary, imgSecondary],
        brochureProtected: true,
        createdAt: '2026-12-18',
      });
    }
  });
  return items;
}

export const DRAFT_PROPERTIES = buildDraftShowcase();

export function filterProperties(properties, { corridor = '', type = '', proximity = '', query = '' } = {}) {
  const q = query.trim().toLowerCase();
  return properties.filter((p) => {
    if (corridor && p.corridorId !== corridor && p.corridorSlug !== corridor) return false;
    if (type && p.propertyType !== type) return false;
    if (proximity && p.highwayProximity !== proximity) return false;
    if (q) {
      const hay = [
        p.refId,
        p.title.en,
        p.title.ta,
        p.generalLocation.en,
        p.generalLocation.ta,
        p.corridorId,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
