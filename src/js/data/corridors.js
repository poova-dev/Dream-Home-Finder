// Eight dynamic highway corridors radiating from Trichy, prioritizing Trichy–Chennai
export const CORRIDORS = [
  {
    id: 'trichy-chennai',
    slug: 'trichy-chennai',
    priority: 1,
    isPriority: true,
    highwayCode: 'NH-38 / NH-45',
    name: {
      en: 'Trichy to Chennai Highway',
      ta: 'திருச்சி – சென்னை நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Chennai Highway',
      ta: 'சென்னை நெடுஞ்சாலை',
    },
    description: {
      en: 'Priority growth corridor connecting Tiruchirappalli toward Samayapuram, Padalur, and Perambalur with strong residential and villa plot demand.',
      ta: 'சமயபுரம், பாடாலூர் மற்றும் பெரம்பலூர் நோக்கி விரிவடையும் முதன்மை குடியிருப்பு மற்றும் வில்லா மனை வளர்ச்சி வழித்தடம்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-madurai',
    slug: 'trichy-madurai',
    priority: 2,
    isPriority: false,
    highwayCode: 'NH-38',
    name: {
      en: 'Trichy to Madurai Highway',
      ta: 'திருச்சி – மதுரை நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Madurai Highway',
      ta: 'மதுரை நெடுஞ்சாலை',
    },
    description: {
      en: 'Southern arterial corridor featuring serene residential layouts and gated communities near Panjappur and Manapparai.',
      ta: 'பஞ்சப்பூர் மற்றும் மணப்பாறை அருகே அமைதியான குடியிருப்பு மனைகள் மற்றும் கேடட் கம்யூனிட்டி திட்டங்கள்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-dindigul',
    slug: 'trichy-dindigul',
    priority: 3,
    isPriority: false,
    highwayCode: 'NH-83',
    name: {
      en: 'Trichy to Dindigul Highway',
      ta: 'திருச்சி – திண்டுக்கல் நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Dindigul Highway',
      ta: 'திண்டுக்கல் நெடுஞ்சாலை',
    },
    description: {
      en: 'Developing residential and semi-urban belt offering accessible plot sizes for families and long-term investors.',
      ta: 'குடும்பங்கள் மற்றும் நீண்டகால முதலீட்டாளர்களுக்கு ஏற்ற குடியிருப்பு மனைகள் கொண்ட வளரும் வழித்தடம்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-thanjavur',
    slug: 'trichy-thanjavur',
    priority: 4,
    isPriority: false,
    highwayCode: 'NH-83',
    name: {
      en: 'Trichy to Thanjavur Highway',
      ta: 'திருச்சி – தஞ்சாவூர் நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Thanjavur Highway',
      ta: 'தஞ்சாவூர் நெடுஞ்சாலை',
    },
    description: {
      en: 'Eastern educational and industrial corridor toward Thuvakudi and Sengipatti with established civic connectivity.',
      ta: 'துவாக்குடி மற்றும் செங்கிப்பட்டி நோக்கி சிறந்த போக்குவரத்து வசதிகளுடன் கூடிய கிழக்கு வழித்தடம்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-pudukkottai',
    slug: 'trichy-pudukkottai',
    priority: 5,
    isPriority: false,
    highwayCode: 'NH-336',
    name: {
      en: 'Trichy to Pudukkottai Highway',
      ta: 'திருச்சி – புதுக்கோட்டை நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Pudukkottai Highway',
      ta: 'புதுக்கோட்டை நெடுஞ்சாலை',
    },
    description: {
      en: 'Airport-adjacent southern corridor offering residential layouts and planned villa communities.',
      ta: 'விமான நிலையம் அருகே அமைந்துள்ள குடியிருப்பு மற்றும் வில்லா மனை திட்டங்களுக்கான வழித்தடம்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-karur',
    slug: 'trichy-karur',
    priority: 6,
    isPriority: false,
    highwayCode: 'NH-81',
    name: {
      en: 'Trichy to Karur Highway',
      ta: 'திருச்சி – கரூர் நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Karur Highway',
      ta: 'கரூர் நெடுஞ்சாலை',
    },
    description: {
      en: 'Western river-belt corridor toward Jeeyapuram and Kulithalai known for greenery, farm lands, and peaceful residential plots.',
      ta: 'ஜீயபுரம் மற்றும் குளித்தலை நோக்கி பசுமையான விவசாய நிலங்கள் மற்றும் அமைதியான குடியிருப்பு மனைகள்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-namakkal',
    slug: 'trichy-namakkal',
    priority: 7,
    isPriority: false,
    highwayCode: 'SH-25 / NH-44',
    name: {
      en: 'Trichy to Namakkal Highway',
      ta: 'திருச்சி – நாமக்கல் நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Namakkal Highway',
      ta: 'நாமக்கல் நெடுஞ்சாலை',
    },
    description: {
      en: 'North-western corridor toward Musiri and Thottiyam suited for residential plots and agricultural estate investments.',
      ta: 'முசிறி மற்றும் தொட்டியம் நோக்கி குடியிருப்பு மற்றும் பண்ணை நில முதலீடுகளுக்கான வழித்தடம்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'trichy-chidambaram',
    slug: 'trichy-chidambaram',
    priority: 8,
    isPriority: false,
    highwayCode: 'NH-81',
    name: {
      en: 'Trichy to Chidambaram Highway',
      ta: 'திருச்சி – சிதம்பரம் நெடுஞ்சாலை',
    },
    shortName: {
      en: 'Chidambaram Highway',
      ta: 'சிதம்பரம் நெடுஞ்சாலை',
    },
    description: {
      en: 'North-eastern corridor via Lalgudi and Ariyalur offering emerging residential and farm-land opportunities.',
      ta: 'லால்குடி மற்றும் அரியலூர் வழியாக வளர்ந்து வரும் குடியிருப்பு மற்றும் பண்ணை நில வாய்ப்புகள்.',
    },
    heroImage:
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
  },
];

export function getCorridorBySlug(slug) {
  return CORRIDORS.find((c) => c.slug === slug || c.id === slug) || null;
}
