// Structured bilingual translation dictionary (English & Natural Tamil)
const STORAGE_KEY = 'dhf_lang';

export const translations = {
  en: {
    brand: {
      name: 'Dream Home Finder',
      tagline: 'Your Dream Property. Our Professional Guidance.',
      heroHeadline: 'Find Your Dream. Own Your Future.',
      established: 'Established 23 May 2021 • Tiruchirappalli, Tamil Nadu',
      founderName: 'Mr. R. Narayanasamy',
      founderRole: 'Founder & Principal Real Estate Channel Partner',
      address: 'Tiruchirappalli (Trichy), Tamil Nadu',
      phoneDisplay: '+91 74061 66611',
      phoneHref: 'tel:+917406166611',
    },
    nav: {
      home: 'Home',
      explore: 'Explore Projects',
      corridors: 'Highway Corridors',
      farmlands: 'Farm Lands',
      resale: 'House & Resale',
      partnership: 'Land Partnership',
      about: 'About Us',
      blog: 'Guides & Blog',
      contact: 'Contact',
      admin: 'Admin',
      bookVisit: 'Book Site Visit',
    },
    hero: {
      badge: 'Trichy’s Trusted Real Estate Channel Partner',
      subtitle:
        'Connecting prospective buyers with residential plots, premium villa plots, and gated community developments across eight major Trichy highway corridors.',
      ctaPrimary: 'Explore Projects',
      ctaSecondary: 'Book a Site Visit',
      searchPlaceholder: 'Corridor, plot type, or reference ID...',
      searchCorridorLabel: 'Highway Corridor',
      searchTypeLabel: 'Property Type',
      searchProximityLabel: 'Highway Access',
      searchKeywordLabel: 'Reference ID / Keyword',
      searchBtn: 'Search',
    },
    common: {
      allCorridors: 'All 8 Corridors',
      allTypes: 'All Property Types',
      allProximity: 'On-Road & Near-Highway',
      onRoad: 'On-Road',
      nearHighway: 'Near-Highway',
      residentialPlot: 'Residential Plots',
      villaPlot: 'Premium Villa Plots',
      gatedCommunity: 'Gated Community',
      farmLand: 'Farm Lands',
      resaleHome: 'House Finding & Resale',
      anyBudget: 'Any Budget',
      viewDetails: 'View Details',
      enquireNow: 'Enquire Now',
      requestBrochure: 'Request Brochure',
      bookSiteVisit: 'Book Site Visit',
      whatsappEnquire: 'WhatsApp',
      callNow: 'Call +91 74061 66611',
      draftBadge: 'Draft — Pending Verification',
      verifiedBadge: 'Verified Listing',
      demoBannerTitle: 'Client Demo Preview Mode',
      demoBannerText:
        'You are viewing unverified draft showcase listings for review. Draft listings are not published on the live public website.',
      exitDemo: 'Exit Demo Preview',
      enterDemo: 'Open Client Demo Preview',
      liveEmptyTitle: 'Verified Corridor Listings Updating',
      liveEmptyDesc:
        'Unverified projects remain in Draft status until client documentation is confirmed. Contact our Trichy advisory desk for current verified availability or preview the draft showcase.',
      priorityBadge: 'Priority Corridor',
      refId: 'Reference ID',
      corridor: 'Highway Corridor',
      location: 'General Surrounding Area',
      proximity: 'Highway Access',
      price: 'Starting Price',
      plotSizes: 'Plot Dimensions',
      approval: 'Approval Information',
      amenities: 'Verified Amenities',
      loading: 'Loading...',
      noResults: 'No matching properties found. Adjust your filters or contact our advisory team.',
      backToExplore: 'Back to Explore Projects',
      submit: 'Submit Enquiry',
      submitting: 'Submitting...',
      successTitle: 'Enquiry Received',
      close: 'Close',
      shareFeedback: 'Share Verified Feedback',
    },
    sections: {
      corridorsEyebrow: 'Tiruchirappalli Growth Belts',
      corridorsTitle: 'Eight Strategic Highway Corridors',
      corridorsSubtitle:
        'Navigate residential and villa plot developments radiating from Tiruchirappalli, with priority focus on the Trichy–Chennai corridor.',
      corridorHubHint: 'Select a highway corridor to explore On-Road and Near-Highway opportunities',
      featuredEyebrow: 'Curated Corridor Selection',
      featuredTitle: 'Featured Projects',
      featuredSubtitle:
        'Explore verified developments. Unconfirmed project details are kept in Draft status until verified.',
      founderTitle: 'Leadership & Channel Partner Ethos',
      founderSubtitle: 'Founded on 23 May 2021 by Mr. R. Narayanasamy',
      founderQuote:
        '“Every family deserves transparent guidance, clear documentation, and a location built for long-term value—never pressure.”',
      founderBio:
        'Since 23 May 2021, Dream Home Finder has focused exclusively on connecting genuine property buyers with residential plots, villa plots, and gated developments across Tiruchirappalli’s eight highway corridors—prioritizing clarity, ethical representation, and guided site visits.',
      servicesTitle: 'Our Advisory Services',
      servicesSubtitle: 'Dedicated buyer representation and land-owner collaboration—not a rental marketplace.',
      journeyTitle: 'Your Guided Buyer Journey',
      journeySubtitle: 'A structured, transparent path from initial discovery to registration.',
      testimonialsTitle: 'Client Perspectives',
      testimonialsSubtitle: 'Verified client reviews will be published here upon confirmation.',
      testimonialsNote:
        'In keeping with our commitment to authenticity, Dream Home Finder publishes only verified client feedback—no fabricated reviews or unverified statistics.',
      partnerCtaTitle: 'Are You a Land Owner or Developer?',
      partnerCtaSubtitle:
        'Partner with Dream Home Finder for ethical channel marketing, qualified buyer outreach, and structured site-visit management.',
      partnerCtaBtn: 'Explore Land Owner Partnership',
      contactTitle: 'Connect With Our Advisory Desk',
      contactSubtitle: 'Speak directly with our Trichy team for corridor guidance, site visits, or brochure authorization.',
    },
    forms: {
      buyerTab: 'Buyer Enquiry',
      ownerTab: 'Land Owner Partnership',
      fullName: 'Full Name',
      phone: 'Mobile / WhatsApp Number',
      email: 'Email Address (Optional)',
      preferredCorridor: 'Preferred Highway Corridor',
      budget: 'Estimated Budget',
      budgetUnder15: 'Under ₹15 Lakhs',
      budget15to30: '₹15L – ₹30 Lakhs',
      budget30to60: '₹30L – ₹60 Lakhs',
      budget60plus: '₹60 Lakhs+',
      projectRef: 'Project Reference ID (if any)',
      message: 'Requirements / Preferred Plot Size',
      visitDate: 'Preferred Site Visit Date',
      consent:
        'I consent to Dream Home Finder contacting me via phone, WhatsApp, or email regarding property enquiries in accordance with the Privacy Policy.',
      landLocation: 'Land General Location / Highway',
      landExtent: 'Approximate Land Extent (Acres / Sq.ft)',
      landType: 'Property Category (Layout / Farm Land / Villa Project)',
      brochureTitle: 'Authorized Brochure Request',
      brochureNote:
        'Private project brochures and layout plans are shared only after enquiry verification and advisory approval.',
      validationError: 'Please enter your full name, a valid mobile number, and accept the consent checkbox.',
      rateLimitError: 'Please wait a few seconds before submitting another enquiry.',
    },
    footer: {
      aboutText:
        'Dream Home Finder is a Trichy-based real estate channel partner established on 23 May 2021 by Mr. R. Narayanasamy, connecting buyers with residential plots, villa plots, and gated communities.',
      quickLinks: 'Quick Links',
      corridorsHeading: 'Top Corridors',
      legalHeading: 'Legal & Compliance',
      privacyTerms: 'Privacy Policy & Terms',
      disclosure:
        'Channel Partner Disclosure: Dream Home Finder acts as a real estate channel partner and buyer advisor. All prices, approvals, and layouts are subject to developer verification.',
      copyright: '© 2021–2026 Dream Home Finder, Trichy. All rights reserved.',
    },
  },
  ta: {
    brand: {
      name: 'டிரீம் ஹோம் ஃபைண்டர்',
      tagline: 'உங்கள் கனவு சொத்து. எங்கள் தொழில்முறை வழிகாட்டுதல்.',
      heroHeadline: 'உங்கள் கனவைக் கண்டறியுங்கள். உங்கள் எதிர்காலத்தை உரிமையாக்குங்கள்.',
      established: 'நிறுவப்பட்டது: 23 மே 2021 • திருச்சிராப்பள்ளி, தமிழ்நாடு',
      founderName: 'திரு. ஆர். நாராயணசாமி',
      founderRole: 'நிறுவனர் & முதன்மை ரியல் எஸ்டேட் சேனல் பார்ட்னர்',
      address: 'திருச்சிராப்பள்ளி (திருச்சி), தமிழ்நாடு',
      phoneDisplay: '+91 74061 66611',
      phoneHref: 'tel:+917406166611',
    },
    nav: {
      home: 'முகப்பு',
      explore: 'திட்டங்கள்',
      corridors: 'நெடுஞ்சாலைகள்',
      farmlands: 'விவசாய நிலம்',
      resale: 'மறுவிற்பனை',
      partnership: 'கூட்டாண்மை',
      about: 'எங்களைப் பற்றி',
      blog: 'வழிகாட்டி',
      contact: 'தொடர்பு',
      admin: 'நிர்வாகம்',
      bookVisit: 'தளப் பார்வை',
    },
    hero: {
      badge: 'திருச்சியின் நம்பகமான ரியல் எஸ்டேட் சேனல் பார்ட்னர்',
      subtitle:
        'திருச்சியின் எட்டு முக்கிய நெடுஞ்சாலை வழித்தடங்களில் குடியிருப்பு மனைகள், பிரீமியம் வில்லா மனைகள் மற்றும் கேடட் கம்யூனிட்டி திட்டங்களுடன் வாங்குபவர்களை இணைக்கிறோம்.',
      ctaPrimary: 'திட்டங்களைப் பார்க்க',
      ctaSecondary: 'தளப் பார்வை பதிவு',
      searchPlaceholder: 'வழித்தடம், சொத்து வகை அல்லது குறிப்பு எண்...',
      searchCorridorLabel: 'நெடுஞ்சாலை வழித்தடம்',
      searchTypeLabel: 'சொத்து வகை',
      searchProximityLabel: 'நெடுஞ்சாலை அணுகல்',
      searchKeywordLabel: 'குறிப்பு எண் / தேடல்',
      searchBtn: 'தேடுக',
    },
    common: {
      allCorridors: 'அனைத்து 8 வழித்தடங்கள்',
      allTypes: 'அனைத்து வகைகள்',
      allProximity: 'நெடுஞ்சாலை ஒட்டிய & அருகிலுள்ளவை',
      onRoad: 'நெடுஞ்சாலை ஒட்டியது',
      nearHighway: 'நெடுஞ்சாலை அருகில்',
      residentialPlot: 'குடியிருப்பு மனைகள்',
      villaPlot: 'பிரீமியம் வில்லா மனைகள்',
      gatedCommunity: 'கேடட் கம்யூனிட்டி',
      farmLand: 'விவசாய நிலங்கள்',
      resaleHome: 'வீடு & மறுவிற்பனை',
      anyBudget: 'எந்த பட்ஜெட்டும்',
      viewDetails: 'விவரங்களைப் பார்க்க',
      enquireNow: 'விசாரிக்கவும்',
      requestBrochure: 'சிறுபுத்தகம் கோரவும்',
      bookSiteVisit: 'தளப் பார்வை பதிவு',
      whatsappEnquire: 'வாட்ஸ்அப்',
      callNow: 'அழைக்க +91 74061 66611',
      draftBadge: 'வரைவு — சரிபார்ப்பு நிலுவையில்',
      verifiedBadge: 'சரிபார்க்கப்பட்ட திட்டம்',
      demoBannerTitle: 'வாடிக்கையாளர் முன்னோட்ட நிலை (Demo Preview)',
      demoBannerText:
        'நீங்கள் சரிபார்ப்பு நிலுவையில் உள்ள வரைவுத் திட்டங்களைப் பார்க்கிறீர்கள். இவை நேரடி பொதுத் தளத்தில் வெளியிடப்படவில்லை.',
      exitDemo: 'முன்னோட்டத்தை மூடு',
      enterDemo: 'மாதிரி முன்னோட்டத்தைப் பார்க்க',
      liveEmptyTitle: 'சரிபார்க்கப்பட்ட திட்டங்கள் புதுப்பிக்கப்படுகின்றன',
      liveEmptyDesc:
        'உறுதிப்படுத்தப்படாத திட்டங்கள் வரைவு நிலையில் வைக்கப்பட்டுள்ளன. தற்போதைய சரிபார்க்கப்பட்ட திட்ட விவரங்களுக்கு எங்கள் ஆலோசனை மையத்தைத் தொடர்பு கொள்ளவும்.',
      priorityBadge: 'முன்னுரிமை வழித்தடம்',
      refId: 'குறிப்பு எண்',
      corridor: 'நெடுஞ்சாலை வழித்தடம்',
      location: 'சுற்றுப்புறப் பகுதி',
      proximity: 'நெடுஞ்சாலை அணுகல்',
      price: 'தொடக்க விலை',
      plotSizes: 'மனை அளவுகள்',
      approval: 'அங்கீகார விவரம்',
      amenities: 'சரிபார்க்கப்பட்ட வசதிகள்',
      loading: 'ஏற்றுகிறது...',
      noResults: 'பொருத்தமான திட்டங்கள் இல்லை. வடிகட்டிகளை மாற்றி முயற்சிக்கவும்.',
      backToExplore: 'திட்டங்களுக்குத் திரும்பு',
      submit: 'விசாரணையைச் சமர்ப்பிக்கவும்',
      submitting: 'சமர்ப்பிக்கிறது...',
      successTitle: 'விசாரணை பெறப்பட்டது',
      close: 'மூடு',
      shareFeedback: 'கருத்தைப் பகிரவும்',
    },
    sections: {
      corridorsEyebrow: 'திருச்சிராப்பள்ளி வளர்ச்சிப் பகுதிகள்',
      corridorsTitle: 'எட்டு முக்கிய நெடுஞ்சாலை வழித்தடங்கள்',
      corridorsSubtitle:
        'திருச்சியிலிருந்து செல்லும் முக்கிய நெடுஞ்சாலைகளில் உள்ள குடியிருப்பு மற்றும் வில்லா மனைகள் — திருச்சி–சென்னை வழித்தடத்திற்கு முன்னுரிமை.',
      corridorHubHint: 'நெடுஞ்சாலை ஒட்டிய மற்றும் அருகிலுள்ள வாய்ப்புகளைக் காண ஒரு வழித்தடத்தைத் தேர்ந்தெடுக்கவும்',
      featuredEyebrow: 'தேர்ந்தெடுக்கப்பட்ட வழித்தடத் திட்டங்கள்',
      featuredTitle: 'சிறப்புத் திட்டங்கள்',
      featuredSubtitle:
        'சரிபார்க்கப்பட்ட திட்டங்களைக் காண்க. உறுதிப்படுத்தப்படாத விவரங்கள் வரைவு நிலையில் உள்ளன.',
      founderTitle: 'தலைமைத்துவம் & சேவை நெறிமுறை',
      founderSubtitle: '23 மே 2021 அன்று திரு. ஆர். நாராயணசாமி அவர்களால் நிறுவப்பட்டது',
      founderQuote:
        '“ஒவ்வொரு குடும்பத்திற்கும் வெளிப்படையான வழிகாட்டுதல், தெளிவான ஆவணங்கள் மற்றும் நீண்டகால மதிப்புள்ள இடம் கிடைக்க வேண்டும்.”',
      founderBio:
        '23 மே 2021 முதல், டிரீம் ஹோம் ஃபைண்டர் திருச்சியின் எட்டு நெடுஞ்சாலை வழித்தடங்களில் உள்ள குடியிருப்பு மனைகள், வில்லா மனைகள் மற்றும் கேடட் கம்யூனிட்டி திட்டங்களுடன் உண்மையான வாங்குபவர்களை இணைத்து வருகிறது.',
      servicesTitle: 'எங்கள் ஆலோசனை சேவைகள்',
      servicesSubtitle: 'வாங்குபவர் வழிகாட்டுதல் மற்றும் நில உரிமையாளர் கூட்டாண்மை சேவைகள் — வாடகைத் தளம் அல்ல.',
      journeyTitle: 'உங்கள் சொத்து வாங்கும் பயணம்',
      journeySubtitle: 'முதல் ஆலோசனை முதல் பத்திரப் பதிவு வரை வெளிப்படையான வழிகாட்டுதல்.',
      testimonialsTitle: 'வாடிக்கையாளர் கருத்துகள்',
      testimonialsSubtitle: 'சரிபார்க்கப்பட்ட வாடிக்கையாளர் கருத்துகள் உறுதிப்படுத்தப்பட்டவுடன் வெளியிடப்படும்.',
      testimonialsNote:
        'உண்மைத்தன்மையைப் பேணும் வகையில், டிரீம் ஹோம் ஃபைண்டர் சரிபார்க்கப்பட்ட வாடிக்கையாளர் கருத்துகளை மட்டுமே வெளியிடுகிறது.',
      partnerCtaTitle: 'நீங்கள் நில உரிமையாளரா அல்லது டெவலப்பரா?',
      partnerCtaSubtitle:
        'தகுதியான வாங்குபவர்களைச் சென்றடைய டிரீம் ஹோம் ஃபைண்டருடன் இணையுங்கள்.',
      partnerCtaBtn: 'நில உரிமையாளர் கூட்டாண்மை',
      contactTitle: 'எங்கள் ஆலோசனை மையத்தைத் தொடர்பு கொள்ளவும்',
      contactSubtitle: 'வழித்தட வழிகாட்டுதல், தளப் பார்வை மற்றும் சிறுபுத்தக அனுமதிக்குத் தொடர்பு கொள்ளுங்கள்.',
    },
    forms: {
      buyerTab: 'வாங்குபவர் விசாரணை',
      ownerTab: 'நில உரிமையாளர் கூட்டாண்மை',
      fullName: 'முழுப் பெயர்',
      phone: 'கைபேசி / வாட்ஸ்அப் எண்',
      email: 'மின்னஞ்சல் (விருப்பம்)',
      preferredCorridor: 'விரும்பும் நெடுஞ்சாலை வழித்தடம்',
      budget: 'உத்தேச பட்ஜெட்',
      budgetUnder15: '₹15 லட்சத்திற்குள்',
      budget15to30: '₹15 லட்சம் – ₹30 லட்சம்',
      budget30to60: '₹30 லட்சம் – ₹60 லட்சம்',
      budget60plus: '₹60 லட்சத்திற்கு மேல்',
      projectRef: 'திட்ட குறிப்பு எண் (இருந்தால்)',
      message: 'தேவைகள் / விரும்பும் மனை அளவு',
      visitDate: 'தளப் பார்வை விரும்பும் தேதி',
      consent:
        'தனியுரிமைக் கொள்கையின்படி எனது சொத்து விசாரணை தொடர்பாக தொலைபேசி, வாட்ஸ்அப் அல்லது மின்னஞ்சல் மூலம் தொடர்பு கொள்ள சம்மதிக்கிறேன்.',
      landLocation: 'நிலத்தின் பொதுவான இடம் / நெடுஞ்சாலை',
      landExtent: 'நிலத்தின் அளவு (ஏக்கர் / சதுர அடி)',
      landType: 'சொத்து வகை (மனைப்பிரிவு / விவசாய நிலம் / வில்லா)',
      brochureTitle: 'அங்கீகரிக்கப்பட்ட சிறுபுத்தகம் கோரிக்கை',
      brochureNote:
        'தனிப்பட்ட திட்ட சிறுபுத்தகங்கள் விசாரணை சரிபார்ப்பு மற்றும் ஆலோசகர் அனுமதிக்குப் பிறகே பகிரப்படும்.',
      validationError: 'தயவுசெய்து உங்கள் முழுப் பெயர், சரியான கைபேசி எண் மற்றும் சம்மதத்தை உள்ளிடவும்.',
      rateLimitError: 'மீண்டும் சமர்ப்பிப்பதற்கு முன் சில விநாடிகள் காத்திருக்கவும்.',
    },
    footer: {
      aboutText:
        'டிரீம் ஹோம் ஃபைண்டர் என்பது 23 மே 2021 அன்று திரு. ஆர். நாராயணசாமி அவர்களால் திருச்சியில் நிறுவப்பட்ட ரியல் எஸ்டேட் சேனல் பார்ட்னர் நிறுவனமாகும்.',
      quickLinks: 'விரைவு இணைப்புகள்',
      corridorsHeading: 'முக்கிய வழித்தடங்கள்',
      legalHeading: 'சட்டம் & விதிமுறைகள்',
      privacyTerms: 'தனியுரிமைக் கொள்கை & விதிமுறைகள்',
      disclosure:
        'சேனல் பார்ட்னர் அறிவிப்பு: அனைத்து விலைகள், அங்கீகாரங்கள் மற்றும் வரைபடங்கள் டெவலப்பர் சரிபார்ப்புக்கு உட்பட்டவை.',
      copyright: '© 2021–2026 டிரீம் ஹோம் ஃபைண்டர், திருச்சி. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    },
  },
};

let currentLang = localStorage.getItem(STORAGE_KEY) === 'ta' ? 'ta' : 'en';
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (lang !== 'en' && lang !== 'ta') return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  applyTranslations();
  listeners.forEach((cb) => cb(lang));
}

export function toggleLang() {
  setLang(currentLang === 'en' ? 'ta' : 'en');
}

export function subscribeLanguage(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function t(keyPath, fallback = '') {
  const keys = keyPath.split('.');
  let obj = translations[currentLang];
  for (const k of keys) {
    if (obj && typeof obj === 'object' && k in obj) {
      obj = obj[k];
    } else {
      return fallback || keyPath;
    }
  }
  return obj;
}

export function applyTranslations(root = document) {
  document.documentElement.lang = currentLang;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (val && typeof val === 'string') {
      el.textContent = val;
    }
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = t(key);
    if (val && typeof val === 'string') {
      el.setAttribute('placeholder', val);
    }
  });
}
