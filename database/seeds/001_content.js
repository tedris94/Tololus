/**
 * @param {import('knex').Knex} knex
 */
exports.seed = async function seed(knex) {
  await knex('enquiry_notes').del();
  await knex('enquiries').del();
  await knex('activity_logs').del();
  await knex('navigation_items').del();
  await knex('settings').del();
  await knex('testimonials').del();
  await knex('team_members').del();
  await knex('faqs').del();
  await knex('insights').del();
  await knex('page_sections').del();
  await knex('businesses').del();

  const businesses = [
    {
      slug: 'tostom-ecommerce',
      name: 'TOSTOM E-Commerce',
      sector_label: 'Digital Commerce',
      summary:
        'Discover a smarter way to shop through digital commerce experiences designed around convenience, accessibility, and personalized retail.',
      overview:
        'TOSTOM delivers digital commerce experiences that help customers discover products, complete transactions, and enjoy modern retail journeys — connected to the broader TGR group.',
      focus_items: JSON.stringify([
        { title: 'Online retail experiences', description: 'Customer-focused shopping journeys across digital channels.' },
        { title: 'Digital storefronts', description: 'Accessible storefront experiences designed for clarity and conversion.' },
        { title: 'Customer-focused shopping journeys', description: 'Personalized pathways from discovery to purchase.' },
        { title: 'Digital transaction experiences', description: 'Reliable, convenient transaction flows.' },
      ]),
      value_points: JSON.stringify([
        'Convenient product discovery',
        'Accessible digital shopping',
        'Modern retail journeys',
      ]),
      sort_order: 1,
      published: true,
      seo_title: 'TOSTOM E-Commerce | Tololus Global Resources',
      seo_description: 'Digital commerce experiences from TOSTOM, a TGR business division.',
    },
    {
      slug: 'modooba-healthcare',
      name: 'MODOOBA Healthcare Service',
      sector_label: 'Healthcare Facilitation',
      summary:
        'Navigate healthcare options with support connecting patients to hospitals, medical specialists, and healthcare services through appropriate professional partnerships.',
      overview:
        'MODOOBA is presented as a healthcare facilitation and coordination service, not as a hospital or clinical provider. No medical outcomes are promised. We help people navigate care options through professional partnerships.',
      focus_items: JSON.stringify([
        { title: 'Healthcare provider connections', description: 'Support connecting people with appropriate providers.' },
        { title: 'Hospital and specialist coordination', description: 'Coordination support across care pathways.' },
        { title: 'Support navigating care options', description: 'Clear guidance when exploring healthcare choices.' },
        { title: 'Healthcare access facilitation', description: 'Practical facilitation through partnerships.' },
      ]),
      value_points: JSON.stringify([
        'Provider navigation',
        'Care option coordination',
        'Professional partnership access',
      ]),
      sort_order: 2,
      published: true,
      seo_title: 'MODOOBA Healthcare Service | Tololus Global Resources',
      seo_description: 'Healthcare facilitation and coordination through MODOOBA.',
    },
    {
      slug: 'tgr-educational-consults',
      name: 'TGR Educational Consults',
      sector_label: 'Education Consultancy',
      summary:
        'Helping students explore educational opportunities through admissions guidance, international study pathways, and scholarship information.',
      overview:
        'TGR Educational Consults supports students and families exploring educational pathways, including international study options and scholarship information, with a thoughtful and practical approach.',
      focus_items: JSON.stringify([
        { title: 'Admissions guidance', description: 'Support exploring institutional options and requirements.' },
        { title: 'International study pathways', description: 'Guidance for considering study abroad journeys.' },
        { title: 'Scholarship information', description: 'Help navigating available scholarship opportunities.' },
      ]),
      value_points: JSON.stringify([
        'Clear educational guidance',
        'International pathway support',
        'Opportunity-focused consulting',
      ]),
      sort_order: 3,
      published: true,
      seo_title: 'TGR Educational Consults | Tololus Global Resources',
      seo_description: 'Educational consultancy for admissions, study pathways, and scholarships.',
    },
    {
      slug: 'nature-delight',
      name: 'Nature Delight',
      sector_label: 'Hospitality & Dining',
      summary:
        'Experience memorable dining through thoughtfully presented cuisine, welcoming hospitality, and a celebration of local and international flavours.',
      overview:
        'Nature Delight brings hospitality and dining experiences that celebrate cuisine, atmosphere, and attentive service.',
      focus_items: JSON.stringify([
        { title: 'Thoughtful cuisine', description: 'Local and international flavours prepared with care.' },
        { title: 'Welcoming hospitality', description: 'Service designed around guest comfort.' },
        { title: 'Memorable dining experiences', description: 'Atmosphere and presentation that delight.' },
      ]),
      value_points: JSON.stringify([
        'Quality dining experiences',
        'Warm hospitality',
        'Culinary variety',
      ]),
      sort_order: 4,
      published: true,
      seo_title: 'Nature Delight | Tololus Global Resources',
      seo_description: 'Hospitality and dining from Nature Delight.',
    },
    {
      slug: 'tololus-realta',
      name: "TOLO'LUS REALTA",
      sector_label: 'Real Estate & Development',
      summary:
        'Bringing property ambitions to life through real estate opportunities, development services, construction-related projects, and considered architectural solutions.',
      overview:
        "TOLO'LUS REALTA supports property and development ambitions through real estate opportunities, development services, and considered architectural solutions.",
      focus_items: JSON.stringify([
        { title: 'Real estate opportunities', description: 'Exploring property pathways with clarity.' },
        { title: 'Development services', description: 'Support across development-related projects.' },
        { title: 'Architectural solutions', description: 'Considered design and development thinking.' },
      ]),
      value_points: JSON.stringify([
        'Property opportunity support',
        'Development expertise',
        'Architectural consideration',
      ]),
      sort_order: 5,
      published: true,
      seo_title: "TOLO'LUS REALTA | Tololus Global Resources",
      seo_description: 'Real estate and development services from TOLO\'LUS REALTA.',
    },
    {
      slug: 'digital-solutions',
      name: 'Digital Solutions',
      sector_label: 'Technology & Innovation',
      summary:
        'Helping businesses adapt and grow through software development, digital transformation, AI-enabled applications, and practical technology solutions.',
      overview:
        'Digital Solutions helps organizations adapt with purposeful technology — software development, digital transformation, and practical AI-enabled applications.',
      focus_items: JSON.stringify([
        { title: 'Software development', description: 'Custom applications aligned to real needs.' },
        { title: 'Digital transformation', description: 'Practical modernization of processes and systems.' },
        { title: 'AI-enabled applications', description: 'Relevant AI where it creates measurable value.' },
      ]),
      value_points: JSON.stringify([
        'Purposeful technology',
        'Practical transformation',
        'Business-aligned solutions',
      ]),
      sort_order: 6,
      published: true,
      seo_title: 'Digital Solutions | Tololus Global Resources',
      seo_description: 'Software, digital transformation, and AI-enabled solutions from TGR.',
    },
  ];

  await knex('businesses').insert(businesses);

  await knex('page_sections').insert([
    {
      page_key: 'home',
      section_key: 'hero',
      title: 'Diverse Expertise. One Vision for Progress.',
      body: 'From digital commerce and healthcare access to education, real estate, hospitality, and technology, we connect people with opportunities that move life and business forward.',
      meta: JSON.stringify({ eyebrow: 'A Diversified Business Group' }),
      sort_order: 1,
      published: true,
    },
    {
      page_key: 'home',
      section_key: 'who_we_are',
      title: 'One Vision. Multiple Ways to Create Value.',
      body: 'Tololus Global Resources brings together complementary services across six business areas. Our approach combines specialized expertise, strategic relationships, and customer-focused execution.',
      meta: JSON.stringify({ label: 'Who We Are' }),
      sort_order: 2,
      published: true,
    },
    {
      page_key: 'home',
      section_key: 'difference',
      title: 'Built Around Opportunities. Driven by Value.',
      body: 'Access a diverse portfolio of services through one connected corporate group.',
      meta: JSON.stringify({
        label: 'The TGR Difference',
        items: [
          { title: 'Multi-Sector Perspective', body: 'Access a diverse portfolio of services through one connected corporate group.' },
          { title: 'Specialized Business Focus', body: 'Each division addresses distinct customer needs with a clear service focus.' },
          { title: 'Relationship-Led Approach', body: 'We value collaboration, responsive communication, and strong professional relationships.' },
          { title: 'Innovation With Purpose', body: 'We embrace relevant technologies and practical ideas to improve the way services are delivered.' },
        ],
      }),
      sort_order: 3,
      published: true,
    },
    {
      page_key: 'home',
      section_key: 'approach',
      title: 'From understanding to forward motion.',
      body: '',
      meta: JSON.stringify({
        label: 'Our Approach',
        steps: [
          { title: 'Understand', body: 'We listen to customer needs and identify the right opportunity.' },
          { title: 'Strategize', body: 'We define an appropriate direction, service approach, and path forward.' },
          { title: 'Deliver', body: 'We coordinate the relevant expertise and resources.' },
          { title: 'Build Forward', body: 'We focus on relationships, improvement, and long-term value.' },
        ],
      }),
      sort_order: 4,
      published: true,
    },
    {
      page_key: 'home',
      section_key: 'partnerships',
      title: "Let's Build Something Valuable Together.",
      body: 'Whether you are exploring a service, seeking a business partner, or discussing a new opportunity, we welcome a conversation.',
      meta: JSON.stringify({ label: 'Partnerships & Collaboration' }),
      sort_order: 5,
      published: true,
    },
    {
      page_key: 'about',
      section_key: 'hero',
      title: 'One enterprise. A wider field of possibility.',
      body: 'Tololus Global Resources is a diversified business group connecting people and organizations with focused services across six distinct sectors.',
      meta: JSON.stringify({ label: 'About TGR' }),
      sort_order: 1,
      published: true,
    },
    {
      page_key: 'about',
      section_key: 'overview',
      title: 'Different capabilities, connected by a shared commitment to value.',
      body: 'TGR brings together digital commerce, healthcare facilitation, education consultancy, hospitality, real estate development, and digital technology under one connected parent brand. Each division maintains a focused service proposition while sharing a customer-centered, relationship-led approach.',
      meta: JSON.stringify({ label: 'Company Overview' }),
      sort_order: 2,
      published: true,
    },
    {
      page_key: 'about',
      section_key: 'vision',
      title: 'Vision statement',
      body: 'To connect people and organizations with opportunities across complementary sectors, creating lasting value through specialized expertise and shared purpose.',
      meta: JSON.stringify({}),
      sort_order: 3,
      published: true,
    },
    {
      page_key: 'about',
      section_key: 'mission',
      title: 'Mission statement',
      body: 'To deliver focused, relationship-led services across our six business divisions while maintaining clarity, professionalism, and practical innovation.',
      meta: JSON.stringify({}),
      sort_order: 4,
      published: true,
    },
    {
      page_key: 'about',
      section_key: 'principles',
      title: 'How we intend to create value.',
      body: '',
      meta: JSON.stringify({
        label: 'Guiding Principles',
        items: [
          { title: 'Customer Focus', body: 'We begin with people, their needs, and the outcomes that matter to them.' },
          { title: 'Adaptability', body: 'We remain responsive to evolving markets, technologies, and opportunities.' },
          { title: 'Professional Trust', body: 'We value clarity, responsibility, and credible working relationships.' },
          { title: 'Practical Innovation', body: 'We pursue ideas and tools that make services more effective and accessible.' },
        ],
      }),
      sort_order: 5,
      published: true,
    },
    {
      page_key: 'privacy',
      section_key: 'content',
      title: 'Privacy Policy',
      body: 'Tololus Global Resources respects your privacy. Information submitted through enquiry forms is used solely to respond to your request and improve our services. We do not sell personal data. Contact details and messages are retained as needed for legitimate business purposes and may be updated or deleted upon verified request. Do not submit medical records, financial credentials, or other highly sensitive information through our public forms.',
      meta: JSON.stringify({}),
      sort_order: 1,
      published: true,
    },
    {
      page_key: 'terms',
      section_key: 'content',
      title: 'Terms of Use',
      body: 'By using this website you agree to use it lawfully and respectfully. Content is provided for general information about Tololus Global Resources and its divisions. Nothing on this site constitutes medical, legal, financial, or professional advice. MODOOBA Healthcare Service is a facilitation service and is not a hospital or clinical provider. We may update these terms periodically. Continued use of the site after changes constitutes acceptance of the updated terms.',
      meta: JSON.stringify({}),
      sort_order: 1,
      published: true,
    },
  ]);

  await knex('insights').insert([
    {
      slug: 'connected-business-thinking',
      title: 'Why connected thinking matters across diverse business sectors',
      category: 'Business & Innovation',
      excerpt: 'How complementary expertise across a diversified group can reveal new paths to value.',
      body: '<p>When businesses operate across complementary sectors, shared insight can surface opportunities that siloed thinking misses. At Tololus Global Resources, connected thinking means listening across divisions while respecting each unit\'s specialized focus.</p><p>This article explores how relationship-led collaboration and multi-sector perspective help customers and partners move from understanding needs to practical forward motion.</p>',
      published: true,
      published_at: knex.fn.now(),
      seo_title: 'Connected business thinking | TGR Insights',
      seo_description: 'Why connected thinking matters across diverse business sectors.',
    },
    {
      slug: 'planning-international-education',
      title: 'Starting a thoughtful international education journey',
      category: 'Education & Opportunity',
      excerpt: 'Questions students can consider when exploring study options abroad.',
      body: '<p>International education is a significant decision. A thoughtful start includes clarifying goals, understanding admissions pathways, exploring scholarship information, and preparing for practical next steps.</p><p>TGR Educational Consults supports students and families as they navigate these questions with clarity and care.</p>',
      published: true,
      published_at: knex.fn.now(),
      seo_title: 'Planning international education | TGR Insights',
      seo_description: 'A thoughtful guide to starting an international education journey.',
    },
    {
      slug: 'practical-digital-transformation',
      title: 'Making digital transformation practical and purposeful',
      category: 'Technology & Transformation',
      excerpt: 'Aligning technology decisions with real organizational needs.',
      body: '<p>Digital transformation works best when it is purposeful — grounded in real operational needs rather than technology for its own sake.</p><p>Our Digital Solutions division focuses on practical software, transformation programmes, and AI-enabled applications that create measurable value.</p>',
      published: true,
      published_at: knex.fn.now(),
      seo_title: 'Practical digital transformation | TGR Insights',
      seo_description: 'Making digital transformation practical and purposeful.',
    },
  ]);

  // Core FAQs — expanded Help Centre set is applied in seed 003_faqs_help_centre.js
  await knex('faqs').insert([
    {
      question: 'What is Tololus Global Resources?',
      answer:
        'Tololus Global Resources (TGR) is a diversified business group with six specialized divisions spanning digital commerce, healthcare facilitation, education consultancy, hospitality, real estate, and digital technology.',
      category: 'About TGR',
      slug: 'what-is-tololus-global-resources',
      keywords: 'tgr, about, group',
      related_link: '/about',
      related_label: 'About TGR',
      sort_order: 10,
      published: true,
    },
    {
      question: 'How do I enquire about a specific division?',
      answer:
        'Use the Contact page and select the relevant business division and enquiry type. Our team will route your message appropriately.',
      category: 'Our Businesses',
      slug: 'how-do-i-enquire-about-a-specific-division',
      keywords: 'enquire, division, contact',
      related_link: '/contact',
      related_label: 'Contact us',
      sort_order: 60,
      published: true,
    },
    {
      question: 'Is MODOOBA a hospital?',
      answer:
        'No. MODOOBA Healthcare Service is a facilitation and coordination service that helps people navigate healthcare options through professional partnerships. It is not a hospital or clinical provider.',
      category: 'Healthcare',
      slug: 'is-modooba-a-hospital',
      keywords: 'modooba, hospital, healthcare',
      related_link: '/businesses/modooba-healthcare',
      related_label: 'MODOOBA overview',
      sort_order: 140,
      published: true,
    },
    {
      question: 'Can I partner with TGR?',
      answer:
        'Yes. Select Partnerships on the contact form or choose Partner With Us from the site navigation. Share your opportunity and we will respond.',
      category: 'Partnerships',
      slug: 'can-i-partner-with-tgr',
      keywords: 'partner, partnership',
      related_link: '/contact',
      related_label: 'Partnership enquiry',
      sort_order: 100,
      published: true,
    },
  ]);

  await knex('testimonials').insert([
    {
      quote: 'TGR connected us with the right division quickly and communicated with clarity throughout.',
      author: 'Amina Bello',
      role: 'Operations Lead',
      location: 'Lagos',
      sort_order: 1,
      published: true,
    },
    {
      quote: 'The educational consultancy guidance was practical and thoughtful for our family\'s planning.',
      author: 'James Okonkwo',
      role: 'Parent',
      location: 'Abuja',
      sort_order: 2,
      published: true,
    },
  ]);

  const teamSocial = {
    linkedin: 'https://www.linkedin.com/company/tololus',
    facebook: 'https://www.facebook.com/',
    youtube: 'https://www.youtube.com/',
    twitter: 'https://x.com/',
    instagram: 'https://www.instagram.com/',
    github: 'https://github.com/',
  };

  await knex('team_members').insert([
    {
      name: 'David Oluwaseun',
      role: 'Chief Executive Officer',
      bio: 'Visionary leader with 15+ years of experience in global business development and strategic management across diversified markets.',
      photo_url: null,
      email: 'david.oluwaseun@tololus.com',
      ...teamSocial,
      sort_order: 1,
      published: true,
    },
    {
      name: 'Sarah Johnson',
      role: 'Chief Operations Officer',
      bio: 'Operations expert focused on streamlining processes and driving efficiency across all TGR service lines.',
      photo_url: null,
      email: 'sarah.johnson@tololus.com',
      ...teamSocial,
      sort_order: 2,
      published: true,
    },
    {
      name: 'Michael Chen',
      role: 'Director of Digital Solutions',
      bio: 'Technology innovator specializing in digital transformation and enterprise solutions that create lasting value.',
      photo_url: null,
      email: 'michael.chen@tololus.com',
      ...teamSocial,
      sort_order: 3,
      published: true,
    },
    {
      name: 'Amara Okonkwo',
      role: 'Head of Healthcare Services',
      bio: 'Healthcare professional dedicated to connecting patients with quality medical services through trusted partnerships.',
      photo_url: null,
      email: 'amara.okonkwo@tololus.com',
      ...teamSocial,
      sort_order: 4,
      published: true,
    },
  ]);

  await knex('settings').insert([
    {
      key: 'brand',
      value: JSON.stringify({
        name: 'Tololus Global Resources',
        shortName: 'TGR',
        tagline: 'Diverse Expertise. One Vision for Progress.',
        footerBlurb: 'Connecting opportunities across six specialized business divisions. Creating lasting value.',
      }),
    },
    {
      key: 'contact',
      value: JSON.stringify({
        email: 'info@tololus.com',
        phone: '+234 (0) 800 000 0000',
        address: 'Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory',
        hours: 'Weekdays: 9:00 AM – 5:00 PM WAT|Weekend: By appointment',
        map_link:
          'https://www.google.com/maps/search/?api=1&query=Wokili%20Street%20Power%20Line%20F01%20Kubwa%20Bawari%20Abuja%20901101%2C%20Federal%20Capital%20Territory',
        map_embed_url:
          'https://maps.google.com/maps?q=Wokili%20Street%20Power%20Line%20F01%20Kubwa%20Bawari%20Abuja%20901101%2C%20Federal%20Capital%20Territory&t=&z=15&ie=UTF8&iwloc=&output=embed',
      }),
    },
    {
      key: 'social',
      value: JSON.stringify({
        linkedin: '#',
        twitter: '#',
        instagram: '#',
        facebook: '#',
      }),
    },
    {
      key: 'seo',
      value: JSON.stringify({
        defaultTitle: 'Tololus Global Resources | Diverse Expertise. One Vision.',
        defaultDescription:
          'Tololus Global Resources connects people with opportunities across e-commerce, healthcare facilitation, education, hospitality, real estate, and digital solutions.',
      }),
    },
  ]);

  await knex('navigation_items').insert([
    { label: 'Home', href: '/', location: 'header', sort_order: 1, published: true },
    { label: 'About Us', href: '/about', location: 'header', sort_order: 2, published: true },
    { label: 'Our Businesses', href: '/businesses', location: 'header', sort_order: 3, published: true },
    { label: 'Team', href: '/team', location: 'header', sort_order: 4, published: true },
    { label: 'Insights', href: '/insights', location: 'header', sort_order: 5, published: true },
    { label: 'Contact', href: '/contact', location: 'header', sort_order: 6, published: true },
    { label: 'About Us', href: '/about', location: 'footer', sort_order: 1, published: true },
    { label: 'Our Businesses', href: '/businesses', location: 'footer', sort_order: 2, published: true },
    { label: 'Team', href: '/team', location: 'footer', sort_order: 3, published: true },
    { label: 'Insights', href: '/insights', location: 'footer', sort_order: 4, published: true },
    { label: 'Contact', href: '/contact', location: 'footer', sort_order: 5, published: true },
    { label: 'FAQ', href: '/faq', location: 'footer', sort_order: 6, published: true },
    { label: 'Privacy Policy', href: '/privacy', location: 'footer', sort_order: 7, published: true },
    { label: 'Terms of Use', href: '/terms', location: 'footer', sort_order: 8, published: true },
  ]);
};
