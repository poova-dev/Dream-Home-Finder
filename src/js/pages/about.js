import { initLayout } from '../components/layout.js';
import { getLang, subscribeLanguage, t, applyTranslations } from '../i18n.js';

initLayout('about');

const ABOUT_CONTENT = {
  en: {
    introExtra:
      'Our mission is to make property buying, selling and investment simpler, more transparent and accessible. We work with reputed landowners, builders and developers to bring quality residential plots and property investment opportunities to customers.',
    purposeEyebrow: 'Our Purpose. Our Promise. Your Dream.',
    founderMsgTitle: 'A Message From Our Founder & Director',
    founderMsgParagraphs: [
      '“Every family has a dream. For some, it is owning their first piece of land. For some, it is building a beautiful home for their parents and children. And for others, it is creating a secure future through a meaningful investment.',
      'I strongly believe that owning a piece of land is not just a financial decision. It is an emotional milestone, a lifetime achievement and a dream that many families work hard to fulfil.',
      'At Dream Home Finder, we understand the emotions, hopes and responsibilities behind every customer’s property decision. Our purpose is not simply to sell plots. It is to help people find the right place where their dreams can take shape, their families can grow and their future can become more secure.',
      'Every customer who approaches us deserves genuine guidance, honest information, personal attention and respectful service. We want every family to feel confident and comfortable throughout their property-buying journey.',
      'Starting with Tiruchirappalli and expanding our property opportunities across Tamil Nadu, we are committed to building lasting relationships through trust, transparency and dedication.',
      'Your trust is our greatest responsibility. Your happiness is our biggest achievement. Thank you for giving Dream Home Finder the opportunity to be a part of your dreams.”',
    ],
    founderSignoff: 'Let’s Grow Together. Let’s Build the Future.',
    founderGratitude: 'With gratitude,',
    founderSignature: 'Narayanasamy AR',
    founderRoleShort: 'Founder & Director, Dream Home Finder',

    visionEyebrow: 'Our Vision',
    visionTitle: 'To Make Every Property Dream a Reality.',
    visionBody1:
      'Our vision is to become a trusted and respected real estate property brand across Tamil Nadu by helping individuals and families discover the right land for their dream homes and future investments.',
    visionBody2:
      'We aspire to create a property-buying experience where every customer feels informed, valued, confident and satisfied.',

    missionEyebrow: 'Our Mission',
    missionTitle: 'Making Property Buying Simple, Transparent and Trustworthy.',
    missionBullets: [
      'Help families discover suitable residential plots within their budget.',
      'Provide genuine project information and transparent pricing.',
      'Offer residential plot opportunities in promising locations across Tamil Nadu.',
      'Guide customers throughout their property selection and buying journey.',
      'Build long-term relationships through honest communication and dependable service.',
      'Make the dream of land ownership more accessible to everyone.',
    ],

    objectiveEyebrow: 'Our Objective',
    objectiveTitle: 'Your Dream. Our Commitment.',
    objectiveItems: [
      'Offer quality residential and premium villa plot opportunities.',
      'Focus on Tiruchirappalli as our primary property market.',
      'Expand our property offerings across other developing locations in Tamil Nadu.',
      'Maintain transparency in project details, pricing and approval information.',
      'Help customers make informed property decisions.',
      'Build customer relationships that last beyond the property transaction.',
    ],

    whyEyebrow: 'Why Dream Home Finder?',
    whyTitle: 'More Than Finding Land. Helping You Find Your Future.',
    whyBullets: [
      'Property opportunities across Tamil Nadu.',
      'Primary focus on Tiruchirappalli.',
      'Multiple budget and plot-size options.',
      'Detailed project and location information.',
      'Site visit assistance.',
      'Customer-focused property guidance.',
    ],

    valuesEyebrow: 'Our Core Values',
    valuesTitle: 'The Principles Behind Everything We Do',
    values: [
      { title: 'Trust', desc: 'We believe every successful relationship begins with trust.' },
      { title: 'Transparency', desc: 'We value honest communication and clear property information.' },
      { title: 'Commitment', desc: 'Every customer deserves our attention, responsibility and dedication.' },
      { title: 'Customer First', desc: 'We understand each family’s requirements, budget and expectations.' },
      { title: 'Integrity', desc: 'We believe in responsible property marketing and ethical business practices.' },
      { title: 'Long-Term Relationships', desc: 'Our relationship with customers should not end after a sale.' },
    ],

    promiseEyebrow: 'Our Promise',
    promiseTitle: 'We Don’t Just Help You Find a Plot. We Help You Take a Step Towards Your Dream.',
    promiseBody:
      'At Dream Home Finder, every enquiry matters, every customer deserves respect and every property decision deserves proper guidance. We are committed to making your journey towards land ownership a memorable and confident experience.',
    finalBrandTitle: 'Your Dream Begins With a Piece of Land.',
    finalBrandSub: 'Every Dream Deserves a Place. Every Family Deserves a Future.',
    finalBrandCta: 'Find Your Dream Plot. Build Your Future.',

    branchName: 'Trichy Main Branch',
  },
  ta: {
    introExtra:
      'சொத்து வாங்குதல், விற்பனை செய்தல் மற்றும் முதலீட்டை எளிமையாகவும், வெளிப்படையாகவும், அனைவருக்கும் அணுகக்கூடியதாகவும் மாற்றுவதே எங்கள் நோக்கம். தரமான குடியிருப்பு மனைகள் மற்றும் முதலீட்டு வாய்ப்புகளை வழங்க புகழ்பெற்ற நில உரிமையாளர்கள் மற்றும் டெவலப்பர்களுடன் இணைந்து பணியாற்றுகிறோம்.',
    purposeEyebrow: 'எங்கள் நோக்கம். எங்கள் வாக்குறுதி. உங்கள் கனவு.',
    founderMsgTitle: 'எங்கள் நிறுவனர் & இயக்குனரின் செய்தி',
    founderMsgParagraphs: [
      '“ஒவ்வொரு குடும்பத்திற்கும் ஒரு கனவு உண்டு. சிலருக்கு அது தங்களது முதல் துண்டு நிலத்தைச் சொந்தமாக்குவது. சிலருக்கு பெற்றோர்களுக்கும் குழந்தைகளுக்கும் அழகான வீடு கட்டுவது. மற்றவர்களுக்கு அர்த்தமுள்ள முதலீட்டின் மூலம் பாதுகாப்பான எதிர்காலத்தை உருவாக்குவது.',
      'ஒரு துண்டு நிலத்தைச் சொந்தமாக்குவது என்பது வெறும் நிதி முடிவு மட்டுமல்ல; அது ஒரு உணர்ச்சிபூர்வமான மைல்கல், வாழ்நாள் சாதனை மற்றும் பல குடும்பங்கள் கடுமையாக உழைத்து நனவாக்கும் கனவு என்று நான் உறுதியாக நம்புகிறேன்.',
      'டிரீம் ஹோம் ஃபைண்டரில், ஒவ்வொரு வாடிக்கையாளரின் சொத்து முடிவின் பின்னணியில் உள்ள உணர்வுகள், நம்பிக்கைகள் மற்றும் பொறுப்புகளை நாங்கள் புரிந்துகொள்கிறோம். மனைகளை விற்பது மட்டும் எங்கள் நோக்கமல்ல; உங்கள் கனவுகள் வடிவம் பெறும், குடும்பங்கள் வளரும் மற்றும் எதிர்காலம் பாதுகாப்பாகும் சரியான இடத்தைக் கண்டறிய உதவுவதே எங்கள் நோக்கம்.',
      'எங்களை அணுகும் ஒவ்வொரு வாடிக்கையாளருக்கும் உண்மையான வழிகாட்டுதல், நேர்மையான தகவல், தனிப்பட்ட கவனம் மற்றும் மரியாதைக்குரிய சேவை கிடைக்க வேண்டும். ஒவ்வொரு குடும்பமும் தங்களது சொத்து வாங்கும் பயணம் முழுவதும் நம்பிக்கையுடனும் நிம்மதியுடனும் இருக்க வேண்டும்.',
      'திருச்சிராப்பள்ளியில் தொடங்கி தமிழ்நாடு முழுவதும் எங்கள் சொத்து வாய்ப்புகளை விரிவுபடுத்தும் நாங்கள், நம்பிக்கை, வெளிப்படைத்தன்மை மற்றும் அர்ப்பணிப்பு மூலம் நீண்டகால உறவுகளை உருவாக்க உறுதிபூண்டுள்ளோம்.',
      'உங்கள் நம்பிக்கையே எங்கள் மிகப்பெரிய பொறுப்பு. உங்கள் மகிழ்ச்சியே எங்கள் மிகப்பெரிய சாதனை. உங்கள் கனவுகளின் ஒரு பகுதியாக இருக்க டிரீம் ஹோம் ஃபைண்டருக்கு வாய்ப்பளித்தமைக்கு நன்றி.”',
    ],
    founderSignoff: 'ஒன்றாக வளர்வோம். எதிர்காலத்தைக் கட்டுவோம்.',
    founderGratitude: 'நன்றியுடன்,',
    founderSignature: 'AR. நாராயணசாமி',
    founderRoleShort: 'நிறுவனர் & இயக்குனர், டிரீம் ஹோம் ஃபைண்டர்',

    visionEyebrow: 'எங்கள் தொலைநோக்கு',
    visionTitle: 'ஒவ்வொரு சொத்து கனவையும் நனவாக்குவது.',
    visionBody1:
      'தனிநபர்கள் மற்றும் குடும்பங்கள் தங்களது கனவு இல்லங்களுக்கும் எதிர்கால முதலீடுகளுக்கும் சரியான நிலத்தைக் கண்டறிய உதவுவதன் மூலம், தமிழ்நாடு முழுவதும் நம்பகமான மற்றும் மரியாதைக்குரிய ரியல் எஸ்டேட் பிராண்டாக மாறுவதே எங்கள் தொலைநோக்கு.',
    visionBody2:
      'ஒவ்வொரு வாடிக்கையாளரும் தெளிவான தகவலுடனும், மதிப்புடனும், நம்பிக்கையுடனும், முழு திருப்தியுடனும் சொத்து வாங்கும் அனுபவத்தை உருவாக்க விரும்புகிறோம்.',

    missionEyebrow: 'எங்கள் நோக்கம்',
    missionTitle: 'சொத்து வாங்குவதை எளிமையாகவும், வெளிப்படையாகவும், நம்பகமானதாகவும் மாற்றுவது.',
    missionBullets: [
      'குடும்பங்கள் தங்கள் பட்ஜெட்டிற்கு ஏற்ற குடியிருப்பு மனைகளைக் கண்டறிய உதவுதல்.',
      'உண்மையான திட்டத் தகவல்களையும் வெளிப்படையான விலைகளையும் வழங்குதல்.',
      'தமிழ்நாடு முழுவதும் வளர்ந்து வரும் பகுதிகளில் குடியிருப்பு மனை வாய்ப்புகளை வழங்குதல்.',
      'சொத்து தேர்வு மற்றும் வாங்கும் பயணம் முழுவதும் வாடிக்கையாளர்களுக்கு வழிகாட்டுதல்.',
      'நேர்மையான தொடர்பு மற்றும் நம்பகமான சேவை மூலம் நீண்டகால உறவுகளை உருவாக்குதல்.',
      'நில உரிமை என்ற கனவை அனைவருக்கும் அணுகக்கூடியதாக மாற்றுதல்.',
    ],

    objectiveEyebrow: 'எங்கள் குறிக்கோள்',
    objectiveTitle: 'உங்கள் கனவு. எங்கள் அர்ப்பணிப்பு.',
    objectiveItems: [
      'தரமான குடியிருப்பு மற்றும் பிரீமியம் வில்லா மனை வாய்ப்புகளை வழங்குதல்.',
      'திருச்சிராப்பள்ளியை எங்கள் முதன்மை சொத்து சந்தையாகக் கவனம் செலுத்துதல்.',
      'தமிழ்நாட்டின் பிற வளர்ந்து வரும் பகுதிகளிலும் எங்கள் திட்டங்களை விரிவுபடுத்துதல்.',
      'திட்ட விவரங்கள், விலைகள் மற்றும் அங்கீகாரத் தகவல்களில் வெளிப்படைத்தன்மையைப் பேணுதல்.',
      'வாடிக்கையாளர்கள் தெளிவான சொத்து முடிவுகளை எடுக்க உதவுதல்.',
      'சொத்து பரிவர்த்தனைக்குப் பிறகும் நீடிக்கும் வாடிக்கையாளர் உறவுகளை உருவாக்குதல்.',
    ],

    whyEyebrow: 'ஏன் டிரீம் ஹோம் ஃபைண்டர்?',
    whyTitle: 'நிலம் தேடுவதை விட மேலானது. உங்கள் எதிர்காலத்தைக் கண்டறிய உதவுகிறோம்.',
    whyBullets: [
      'தமிழ்நாடு முழுவதும் சொத்து வாய்ப்புகள்.',
      'திருச்சிராப்பள்ளியில் முதன்மைக் கவனம்.',
      'பல்வேறு பட்ஜெட் மற்றும் மனை அளவு விருப்பங்கள்.',
      'விரிவான திட்ட மற்றும் இருப்பிடத் தகவல்கள்.',
      'நேரடி தளப் பார்வை உதவி.',
      'வாடிக்கையாளர் மையப்படுத்தப்பட்ட சொத்து வழிகாட்டுதல்.',
    ],

    valuesEyebrow: 'எங்கள் அடிப்படை மதிப்புகள்',
    valuesTitle: 'நாங்கள் செய்யும் அனைத்தின் பின்னணியில் உள்ள கொள்கைகள்',
    values: [
      { title: 'நம்பிக்கை', desc: 'ஒவ்வொரு வெற்றிகரமான உறவும் நம்பிக்கையிலிருந்தே தொடங்குகிறது என்று நம்புகிறோம்.' },
      { title: 'வெளிப்படைத்தன்மை', desc: 'நேர்மையான தொடர்பு மற்றும் தெளிவான சொத்துத் தகவல்களை மதிக்கிறோம்.' },
      { title: 'அர்ப்பணிப்பு', desc: 'ஒவ்வொரு வாடிக்கையாளரும் எங்கள் கவனம், பொறுப்பு மற்றும் அர்ப்பணிப்புக்கு உரியவர்.' },
      { title: 'வாடிக்கையாளர் முதன்மை', desc: 'ஒவ்வொரு குடும்பத்தின் தேவைகள், பட்ஜெட் மற்றும் எதிர்பார்ப்புகளைப் புரிந்துகொள்கிறோம்.' },
      { title: 'நேர்மை', desc: 'பொறுப்பான சொத்து சந்தைப்படுத்தல் மற்றும் நெறிமுறை வணிக நடைமுறைகளை நம்புகிறோம்.' },
      { title: 'நீண்டகால உறவுகள்', desc: 'வாடிக்கையாளர்களுடனான எங்கள் உறவு விற்பனையோடு முடிந்துவிடக் கூடாது.' },
    ],

    promiseEyebrow: 'எங்கள் வாக்குறுதி',
    promiseTitle: 'நாங்கள் உங்களுக்கு மனை தேடுவதில் மட்டும் உதவவில்லை. உங்கள் கனவை நோக்கி ஒரு அடி எடுத்து வைக்க உதவுகிறோம்.',
    promiseBody:
      'டிரீம் ஹோம் ஃபைண்டரில், ஒவ்வொரு விசாரணையும் முக்கியமானது, ஒவ்வொரு வாடிக்கையாளரும் மரியாதைக்குரியவர், ஒவ்வொரு சொத்து முடிவிற்கும் சரியான வழிகாட்டுதல் அவசியம்.',
    finalBrandTitle: 'உங்கள் கனவு ஒரு துண்டு நிலத்துடன் தொடங்குகிறது.',
    finalBrandSub: 'ஒவ்வொரு கனவிற்கும் ஒரு இடம் தேவை. ஒவ்வொரு குடும்பத்திற்கும் ஒரு எதிர்காலம் தேவை.',
    finalBrandCta: 'உங்கள் கனவு மனையைக் கண்டறியுங்கள். உங்கள் எதிர்காலத்தைக் கட்டுங்கள்.',

    branchName: 'திருச்சி தலைமைக் கிளை',
  },
};

function renderAbout() {
  const host = document.getElementById('about-dynamic-root');
  if (!host) return;
  const lang = getLang();
  const c = ABOUT_CONTENT[lang] || ABOUT_CONTENT.en;

  host.innerHTML = `
    <!-- Intro -->
    <div class="space-y-4 max-w-3xl">
      <span class="text-xs font-bold uppercase tracking-widest text-forest">${t('brand.established')}</span>
      <h1 class="font-display text-3xl sm:text-5xl font-bold text-navy">${t('sections.founderTitle')}</h1>
      <p class="text-base text-navy/80 leading-relaxed">${t('footer.aboutText')}</p>
      <p class="text-sm text-navy/75 leading-relaxed">${c.introExtra}</p>
    </div>

    <!-- Founder Card -->
    <div class="bg-white rounded-2xl overflow-hidden border border-navy/10 shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center">
      <div class="lg:col-span-5 p-6 bg-ivory flex items-center justify-center">
        <div class="w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden border border-gold/40 bg-navy-dark shadow-xs">
          <img src="/assets/images/founder-with-logo.jpeg" alt="${t('brand.founderName')} — ${t('brand.name')}" class="w-full h-full object-cover object-center" />
        </div>
      </div>
      <div class="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
        <div class="flex items-center gap-4">
          <img src="/assets/images/logo-sm.png" alt="Dream Home Finder Official Logo" width="52" height="52" class="w-13 h-13 rounded-lg object-contain bg-navy-dark border border-gold/40 p-1" />
          <div>
            <h2 class="font-display text-2xl font-bold text-navy">${t('brand.founderName')}</h2>
            <p class="text-sm text-navy/70">${t('brand.founderRole')}</p>
            <p class="text-xs font-semibold text-gold-dark tracking-wider">${t('brand.founderCredentials')}</p>
          </div>
        </div>
        <blockquote class="font-display text-xl italic text-navy/90 leading-relaxed border-l-4 border-gold pl-5">${t('sections.founderQuote')}</blockquote>
        <p class="text-sm text-navy/75 leading-relaxed">${t('sections.founderBio')}</p>
        <p class="text-xs italic font-semibold text-navy/80">${t('brand.tagline')}</p>
      </div>
    </div>

    <!-- Founder's Message -->
    <section class="bg-white rounded-2xl p-8 sm:p-12 border border-navy/10 shadow-sm space-y-5">
      <div class="space-y-1">
        <span class="text-xs font-bold uppercase tracking-widest text-gold-dark">${c.purposeEyebrow}</span>
        <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy">${c.founderMsgTitle}</h2>
      </div>
      <div class="space-y-4 text-sm sm:text-base text-navy/80 leading-relaxed max-w-4xl">
        ${c.founderMsgParagraphs.map((p) => `<p>${p}</p>`).join('')}
      </div>
      <div class="pt-3 border-t border-navy/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p class="font-display text-lg font-bold text-navy">${c.founderSignoff}</p>
          <p class="text-xs text-navy/65 mt-1">${c.founderGratitude} <strong class="text-navy">${c.founderSignature}</strong> — ${c.founderRoleShort}</p>
        </div>
        <a href="${t('brand.phoneHref')}" class="px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light shrink-0 text-center">${t('common.callNow')}</a>
      </div>
    </section>

    <!-- Vision & Mission -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white rounded-2xl p-6 sm:p-8 border border-navy/10 space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-forest">${c.visionEyebrow}</span>
        <h2 class="font-display text-2xl font-bold text-navy">${c.visionTitle}</h2>
        <p class="text-sm text-navy/80 leading-relaxed">${c.visionBody1}</p>
        <p class="text-sm text-navy/75 leading-relaxed">${c.visionBody2}</p>
      </div>
      <div class="bg-white rounded-2xl p-6 sm:p-8 border border-navy/10 space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-gold-dark">${c.missionEyebrow}</span>
        <h2 class="font-display text-2xl font-bold text-navy">${c.missionTitle}</h2>
        <ul class="space-y-2 text-sm text-navy/80 list-disc pl-5">
          ${c.missionBullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Objective & Why Dream Home Finder -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white rounded-2xl p-6 sm:p-8 border border-navy/10 space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-forest">${c.objectiveEyebrow}</span>
        <h2 class="font-display text-2xl font-bold text-navy">${c.objectiveTitle}</h2>
        <ol class="space-y-2 text-sm text-navy/80 list-decimal pl-5">
          ${c.objectiveItems.map((i) => `<li>${i}</li>`).join('')}
        </ol>
      </div>
      <div class="bg-white rounded-2xl p-6 sm:p-8 border border-navy/10 space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-gold-dark">${c.whyEyebrow}</span>
        <h2 class="font-display text-2xl font-bold text-navy">${c.whyTitle}</h2>
        <ul class="space-y-2 text-sm text-navy/80 list-disc pl-5">
          ${c.whyBullets.map((w) => `<li>${w}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Core Values -->
    <section class="bg-white rounded-2xl p-6 sm:p-8 border border-navy/10 space-y-6">
      <div class="space-y-1">
        <span class="text-xs font-bold uppercase tracking-widest text-forest">${c.valuesEyebrow}</span>
        <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy">${c.valuesTitle}</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
        ${c.values
          .map(
            (v) => `
          <div class="p-4 rounded-xl bg-ivory border border-navy/10 space-y-1">
            <h3 class="font-display text-base font-bold text-navy">${v.title}</h3>
            <p class="text-xs text-navy/75">${v.desc}</p>
          </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- Our Promise & Final Brand Message -->
    <section class="bg-ivory-dark/60 rounded-2xl p-8 sm:p-10 border border-gold/30 text-center space-y-3">
      <span class="text-xs font-bold uppercase tracking-widest text-gold-dark">${c.promiseEyebrow}</span>
      <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy max-w-3xl mx-auto">${c.promiseTitle}</h2>
      <p class="text-sm text-navy/80 max-w-2xl mx-auto leading-relaxed">${c.promiseBody}</p>
      <div class="pt-3 space-y-1">
        <p class="font-display text-lg font-bold text-navy">${c.finalBrandTitle}</p>
        <p class="text-xs sm:text-sm italic text-navy/75">${c.finalBrandSub}</p>
        <p class="text-xs font-semibold text-forest uppercase tracking-wider pt-1">${c.finalBrandCta}</p>
      </div>
    </section>

    <!-- Leadership Vision & Branch Network -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white rounded-2xl p-6 sm:p-8 border border-navy/10">
      <div class="space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-gold-dark">${t('sections.branchesTitle')}</span>
        <h2 class="font-display text-2xl font-bold text-navy">${c.branchName}</h2>
        <p class="text-sm font-semibold text-forest">${t('brand.branches')}</p>
        <p class="text-sm text-navy/75 leading-relaxed">${t('sections.branchesNote')}</p>
        <p class="text-sm text-navy/75 leading-relaxed">${t('sections.testimonialsNote')}</p>
        <a href="/contact.html" class="inline-block px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light">${t('nav.contact')}</a>
      </div>
      <div class="rounded-xl overflow-hidden border border-gold/30 aspect-[4/5] max-w-[340px] mx-auto w-full bg-navy-dark">
        <img src="/assets/images/founder-vision.jpeg" alt="Dream Home Finder Leadership Vision" loading="lazy" class="w-full h-full object-cover object-top" />
      </div>
    </div>
  `;

  applyTranslations(host);
}

subscribeLanguage(renderAbout);
renderAbout();
