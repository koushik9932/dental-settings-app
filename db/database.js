const Datastore = require('nedb-promises');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_DIR = process.env.RENDER_DATA_DIR ? path.join(process.env.RENDER_DATA_DIR, 'db') : path.join(__dirname, '..', 'data');

// Create datastores
const db = {
  users: Datastore.create({ filename: path.join(DB_DIR, 'users.db'), autoload: true }),
  pages: Datastore.create({ filename: path.join(DB_DIR, 'pages.db'), autoload: true }),
  posts: Datastore.create({ filename: path.join(DB_DIR, 'posts.db'), autoload: true }),
  services: Datastore.create({ filename: path.join(DB_DIR, 'services.db'), autoload: true }),
  packages: Datastore.create({ filename: path.join(DB_DIR, 'packages.db'), autoload: true }),
  testimonials: Datastore.create({ filename: path.join(DB_DIR, 'testimonials.db'), autoload: true }),
  media: Datastore.create({ filename: path.join(DB_DIR, 'media.db'), autoload: true }),
  forms: Datastore.create({ filename: path.join(DB_DIR, 'forms.db'), autoload: true }),
  bookings: Datastore.create({ filename: path.join(DB_DIR, 'bookings.db'), autoload: true }),
  settings: Datastore.create({ filename: path.join(DB_DIR, 'settings.db'), autoload: true }),
  navigation: Datastore.create({ filename: path.join(DB_DIR, 'navigation.db'), autoload: true })
};

async function initDatabase() {
  const fs = require('fs');
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

  // Seed admin user
  const adminExists = await db.users.findOne({ username: 'admin' });
  if (!adminExists) {
    const hash = bcrypt.hashSync('admin123', 10);
    await db.users.insert({ username: 'admin', password_hash: hash, role: 'admin', created_at: new Date().toISOString() });
    console.log('✅ Default admin user created (admin / admin123)');
  }

  // Seed settings
  const settingsExist = await db.settings.findOne({ key: 'site_name' });
  if (!settingsExist) {
    const defaults = [
      ['site_name', 'Emergency Dental Care USA'], ['site_tagline', 'Everett, WA'],
      ['primary_color', '#ce2a3a'], ['secondary_color', '#1a1f36'],
      ['font_family', 'Inter, system-ui, sans-serif'],
      ['phone', '(425) 312-6497'], ['email', 'info@emergencydental.com'],
      ['address', '1111 Pacific Ave, Everett, WA 98201'],
      ['facebook', 'https://www.facebook.com/everettemergencydentalcareusa/'],
      ['twitter', 'https://twitter.com/EdcWashington'],
      ['linkedin', 'https://www.linkedin.com/company/emergency-dental-care'],
      ['yelp', 'https://www.yelp.com/biz/emergency-dental-care-usa-everett'],
      ['google_maps', 'https://goo.gl/maps/LRwahcYYvHy'],
      ['hours_weekday', '9:00 AM - 9:00 PM'], ['hours_weekend', '9:00 AM - 9:00 PM'],
      ['show_hero', '1'], ['show_feature_grid', '1'], ['show_services', '1'], ['show_bundle_banner', '1'],
      ['show_office_tour', '1'], ['show_faqs', '1'], ['show_reviews', '1'],
      ['show_cta', '1'], ['show_blog', '1'], ['analytics_id', ''], ['schema_markup', '1'],
      
      // Feature Grid Settings
      ['feature_grid_image', '/uploads/default-office.jpg'],
      ['feature_grid_bg_color', '#ff0015'],
      ['feature_grid_text_color', '#ffffff'],
      ['feature_1_icon', 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'], // Clock
      ['feature_1_title', 'OPEN 7 DAYS A\nWEEK'],
      ['feature_2_icon', 'M13.5 13.513c-.6-.62-1.95-1.513-3-1.513-1.74 0-2.88.94-3.51 1.57-.49.49-1.29.34-1.6-.28-.38-.76-.08-1.53.53-2.14.8-.8 2.21-1.93 4.58-1.93 2.14 0 3.73 1.09 4.6 2.02.6.64.91 1.47.54 2.19-.29.58-.99.78-1.52.32l-.62-.24z M15 5A3 3 0 119 5a3 3 0 016 0z'], // Walk-ins
      ['feature_2_title', 'WALK-INS\nWELCOME'],
      ['feature_3_icon', 'M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'], // Smile
      ['feature_3_title', 'SAME-DAY\nTREATMENT'],
      ['feature_4_icon', 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'], // Credit Card
      ['feature_4_title', 'FINANCING\nAVAILABLE']
    ];
    for (const [key, value] of defaults) {
      await db.settings.insert({ key, value, updated_at: new Date().toISOString() });
    }
    console.log('✅ Default settings created');
  }

  // Seed navigation
  const navExists = await db.navigation.findOne({});
  if (!navExists) {
    const navItems = [
      ['Home', 'index.html', 1], ['Services', 'services.html', 2],
      ['Financing', 'financing.html', 3], ['Insurance & Payment', 'insurance-payment.html', 4],
      ['What to Expect', 'what-to-expect.html', 5], ['About Us', 'about-us.html', 6],
      ['Contact Us', 'contact-us.html', 7]
    ];
    for (const [label, url, sort_order] of navItems) {
      await db.navigation.insert({ label, url, sort_order, visible: 1 });
    }
    console.log('✅ Default navigation created');
  }

  // Seed services
  const svcExists = await db.services.findOne({});
  if (!svcExists) {
    const services = [
      { name: 'Cavity Fillings', slug: 'cavity-fillings', icon: '🪥', short_description: 'Restore damaged teeth', content: 'Dental cavity fillings are the most common dental restoration. Many of us have fillings in our mouths already.\n\nWhen caught early, tooth decay has a relatively quick and easy fix, involving the removal of existing pockets of decay and filling of the cavity with tooth-colored dental resin or metal amalgam materials.\n\nBecause fillings are so common, it\'s easy to overlook how important they are in helping to prevent pain as well as bigger dental issues.', key_points: '["Most common dental restoration","Quick and easy fix when caught early","Prevents pain and bigger dental issues","Tooth-colored dental resin or metal amalgam","Same-day treatment available"]', sort_order: 1 },
      { name: 'Chipped Teeth', slug: 'chipped-teeth', icon: '🦷', short_description: 'Repair broken teeth', content: 'Chips Happen! Sometimes it is caused by everyday wear and tear, other times it\'s a sudden trauma. It can be uncomfortable or downright painful, but it\'s important to seek emergency dental attention right away.\n\nYour tooth enamel is the hardest substance in the human body. The enamel is the first and most important line of defense against tooth decay and plaque.', key_points: '["Seek emergency dental attention right away","Tooth enamel is the hardest substance in the body","Can be caused by wear, tear, or trauma","Restorative treatments available","Same-day emergency care"]', sort_order: 2 },
      { name: 'Deep Cleaning', slug: 'deep-cleaning', icon: '✨', short_description: 'Thorough dental cleaning', content: 'Your gums are just as important as your teeth when it comes to maintaining your oral health.\n\nIt is vital to prevent and treat gum disease, which is caused by heavy plaque and tartar buildup on your teeth.\n\nTo treat gingivitis and prevent serious conditions of the gums, we provide periodontal scaling and root planing treatment.', key_points: '["Prevents and treats gum disease","Removes heavy plaque and tartar buildup","Periodontal scaling and root planing","Laser or ultrasonic treatment available","Preserves long-term oral health"]', sort_order: 3 },
      { name: 'Dental Bridges', slug: 'dental-bridges', icon: '🔗', short_description: 'Replace missing teeth', content: 'A commonsense alternative to dentures or dental implants, a dental bridge is used to bridge a gap in your mouth where one or more teeth are missing.\n\nEmergency Dental Care in Everett, WA can create a custom dental bridge to hold artificial teeth in a place where needed.', key_points: '["Alternative to dentures or implants","Custom-made to fit your mouth","Prevents chewing and bite problems","Keeps teeth from shifting","Restores appearance and function"]', sort_order: 4 },
      { name: 'Dental Crowns', slug: 'dental-crowns', icon: '👑', short_description: 'Protect damaged teeth', content: 'Dental crowns are a type of dental restoration which offer protection and improve a tooth\'s look.\n\nCrowns are placed over a damaged, restored, or unattractive tooth. They are typically made of very strong ceramic or porcelain material and are created to match the color of your surrounding teeth.', key_points: '["Protects and improves tooth appearance","Strong ceramic or porcelain material","Color-matched to natural teeth","Quick visit if crown falls off","Restores function and beauty"]', sort_order: 5 },
      { name: 'Dentures', slug: 'dentures', icon: '🦷', short_description: 'Full tooth replacement', content: 'Dentures are a popular and affordable way of restoring missing teeth.\n\nFull dentures from Emergency Dental Care USA in Everett, WA can give you back your smile and improve your bite and speech.', key_points: '["Popular and affordable option","Advanced denture technology","Improves bite, speech, and confidence","Custom fit for upper, lower, or both arches","Denture repair services available"]', sort_order: 6 },
      { name: 'Exam & X-rays', slug: 'exam-xrays', icon: '🔬', short_description: 'Comprehensive diagnostics', content: 'Even if you think you know the cause, the first step to treating the cause of a toothache or other dental emergency is an exam and x-rays.\n\nThe only way to identify the cause of any dental issues you may have is to get an exam and x-rays.', key_points: '["First step for any dental emergency","Identifies the cause of dental issues","Limited Dental Exam – $95","Comprehensive Dental Exam – $150","Recommended at least twice a year"]', sort_order: 7 },
      { name: 'Partial Dentures', slug: 'partial-dentures', icon: '🦷', short_description: 'Partial tooth replacement', content: 'If you\'re missing one tooth or a few, partial dentures are a great option to restore the appearance and function of your smile.\n\nPartial dentures are created using a plastic and metal framework that holds one or more false teeth.', key_points: '["Great option for one or a few missing teeth","Plastic and metal framework","Clips onto surrounding teeth","Prevents bite and jaw problems","Restores appearance and function"]', sort_order: 8 },
      { name: 'Root Canals', slug: 'root-canals', icon: '🩺', short_description: 'Save infected teeth', content: 'People often fear root canals… but they\'re not nearly as scary or painful as you might think.\n\nIf your tooth\'s roots get infected, root canal therapy may be able to save your tooth. This treatment involves cleaning out the canals inside the root, removing the abscess, filling the canals, and then capping the tooth with a strong new crown.', key_points: '["Designed to relieve pain, not cause it","Saves infected teeth","Cleans canals, removes abscess","Tooth capped with strong new crown","Same-day treatment available"]', sort_order: 9 },
      { name: 'Teeth Cleaning', slug: 'teeth-cleaning', icon: '🪥', short_description: 'Professional cleaning', content: 'Regular teeth cleanings at Emergency Dental Care USA in Everett, WA are essential for your good oral health.\n\nOver time plaque and tartar build up on your teeth, and can lead to gum disease and bleeding gums.', key_points: '["Essential for good oral health","Prevents gum disease and bleeding gums","Identifies cavities early","Part of good oral health routine","Can be combined with other services"]', sort_order: 10 },
      { name: 'Tooth Extractions', slug: 'tooth-extractions', icon: '🔧', short_description: 'Safe tooth removal', content: 'If you have an abscess, or tooth infection, a tooth extraction may be necessary.\n\nEmergency Dental Care USA usually advocates for repairing and saving a tooth whenever possible. However sometimes the best course of action is to pull a tooth.', key_points: '["We try to save teeth first","Local anesthetics for comfort","Surgical extractions if needed","Post-operative instructions provided","Same-day emergency extractions"]', sort_order: 11 },
      { name: 'Toothaches & Tooth Pain', slug: 'toothaches', icon: '💊', short_description: 'Fast pain relief', content: 'Nearly everyone experiences tooth pain at some point. They can be crippling, and left untreated, can lead to very serious infections.\n\nWhen you have a toothache, it may be the result of dental cavities, cracked or chipped teeth, exposed tooth roots, gum disease, or a dental abscess.', key_points: '["Can lead to serious infections if untreated","Many possible causes of tooth pain","Dull or sharp pain both merit attention","We are here day and night","Call right away for emergency pain"]', sort_order: 12 },
      { name: 'Treatment Planning', slug: 'treatment-planning', icon: '📋', short_description: 'Customized dental plans', content: 'Treatment planning provides a plan to address your dental needs, and provide you the healthiest, most beautiful smile.\n\nFirst, we listen to any concerns you may have about your oral health. We then provide a dental exam and x-rays.', key_points: '["Customized to your individual needs","Includes exam, x-rays, and history review","Immediate pain addressed first","Long-term dental health planning","Future appointments at your pace"]', sort_order: 13 },
      { name: 'Veneers', slug: 'veneers', icon: '✨', short_description: 'Cosmetic enhancement', content: 'Veneers offer a great solution for improving the look and feel of your teeth.\n\nVeneers are thin shells of composite material or porcelain made to look like natural teeth. They can quickly modify the shape, size, and even the length of your teeth.', key_points: '["Thin shells of composite or porcelain","Look like natural teeth","Modify shape, size, and length","Fix stained, chipped, or misshapen teeth","Fast cosmetic upgrade"]', sort_order: 14 },
      { name: 'Wisdom Teeth Extractions', slug: 'wisdom-teeth', icon: '🦷', short_description: 'Wisdom tooth removal', content: 'Most people have wisdom teeth, or third molars. Many people have difficulty keeping them clean or don\'t have room for them.\n\nWisdom teeth can cause acute and unexpected pain due to decay or infection.', key_points: '["Most people have wisdom teeth issues","Can cause acute and unexpected pain","May remain hidden beneath gums","Infection can spread to surrounding areas","Same-day extraction available"]', sort_order: 15 }
    ];
    for (const svc of services) {
      await db.services.insert({ ...svc, extra_section: '', meta_title: '', meta_description: '', status: 'published', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    console.log('✅ Default services created (15 services)');
  }

  // Seed testimonials
  const testExists = await db.testimonials.findOne({});
  if (!testExists) {
    const testimonials = [
      { patient_name: 'Sarah M.', rating: 5, text: 'Amazing experience! They got me in same-day when I was in terrible pain. The staff was so caring and professional. Highly recommend!' },
      { patient_name: 'James K.', rating: 5, text: 'I was terrified of the dentist but the team here made me feel so comfortable. My root canal was painless and quick. Thank you!' },
      { patient_name: 'Maria L.', rating: 5, text: 'Best emergency dental care in Everett. They accept walk-ins and the wait time was minimal. Very clean and modern office.' },
      { patient_name: 'David W.', rating: 4, text: 'Great service and fair pricing. They helped me with my chipped tooth and it looks perfect now. Will definitely be back.' },
      { patient_name: 'Jennifer P.', rating: 5, text: 'The financing options made it possible for me to get the dental work I needed. The whole process was smooth and easy.' }
    ];
    for (const t of testimonials) {
      await db.testimonials.insert({ ...t, status: 'published', created_at: new Date().toISOString() });
    }
    console.log('✅ Sample testimonials created');
  }

  // Seed blog posts
  const postExists = await db.posts.findOne({});
  if (!postExists) {
    const posts = [
      { title: '5 Signs You Need Emergency Dental Care', slug: '5-signs-emergency-dental-care', content: 'Dental emergencies can happen when you least expect them. Here are five signs that indicate you need immediate dental attention:\n\n1. **Severe Tooth Pain** - Persistent, intense pain.\n2. **Swollen Gums or Face** - Swelling can indicate an abscess.\n3. **Knocked-Out Tooth** - Time is critical.\n4. **Broken or Cracked Tooth** - Can expose the nerve.\n5. **Bleeding That Won\'t Stop** - Needs immediate attention.', excerpt: 'Learn the five warning signs for emergency dental care.', category: 'Dental Tips', tags: 'emergency,dental care', status: 'published' },
      { title: 'How to Prevent Cavities: A Complete Guide', slug: 'how-to-prevent-cavities', content: 'Cavities are one of the most common dental problems, but they are largely preventable.\n\n**Brush Properly** - Brush twice a day for at least two minutes.\n**Floss Daily** - Removes plaque between teeth.\n**Regular Dental Visits** - Every six months.\n**Watch Your Diet** - Limit sugary foods.\n**Use Mouthwash** - Reduces bacteria.', excerpt: 'A comprehensive guide to preventing cavities.', category: 'Oral Health', tags: 'cavities,prevention', status: 'published' },
      { title: 'What to Do When You Chip a Tooth', slug: 'what-to-do-chip-tooth', content: 'Chipping a tooth can be scary, but knowing what to do can make all the difference.\n\n**Save Any Pieces** - Your dentist may reattach them.\n**Rinse Your Mouth** - Gently with warm water.\n**Apply Pressure** - For bleeding.\n**Use a Cold Compress** - Reduce swelling.\n**See a Dentist ASAP** - Contact us for same-day treatment.', excerpt: 'Step-by-step guide for a chipped tooth.', category: 'Dental Tips', tags: 'chipped tooth,emergency', status: 'published' }
    ];
    for (const p of posts) {
      await db.posts.insert({ ...p, meta_title: '', meta_description: '', featured_image: '', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    console.log('✅ Sample blog posts created');
  }

  // Seed packages
  const pkgExists = await db.packages.findOne({});
  if (!pkgExists) {
    const packages = [
      { name: 'Emergency Relief Package', description: 'Quick relief for dental emergencies. Includes exam, x-ray, and same-day treatment.', price: '$199', features: '["Same-day exam & x-rays","Emergency pain relief","Treatment plan included","Walk-ins welcome"]' },
      { name: 'Comprehensive Care Bundle', description: 'Full dental exam with cleaning and treatment planning for long-term oral health.', price: '$299', features: '["Full mouth x-rays","Professional teeth cleaning","Comprehensive exam","Personalized treatment plan"]' },
      { name: 'Smile Restoration Package', description: 'Cosmetic dental solutions to restore your confidence and beautiful smile.', price: 'From $499', features: '["Teeth whitening options","Veneer consultation","Crown & bridge assessment","Flexible financing available"]' }
    ];
    for (const p of packages) {
      await db.packages.insert({ ...p, status: 'published', sort_order: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    console.log('✅ Sample packages created');
  }

  console.log('✅ Database initialized successfully');
}

module.exports = { db, initDatabase };
