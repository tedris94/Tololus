function slugify(input) {
  return String(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 160);
}

/**
 * Expanded Help Centre FAQs grounded in verified site/product behaviour.
 * Upserts by slug so re-running seed refreshes content without wiping other tables.
 * @param {import('knex').Knex} knex
 */
exports.seed = async function seed(knex) {
  const faqs = [
    {
      question: 'What is Tololus Global Resources?',
      answer:
        'Tololus Global Resources (TGR) is a diversified business group with six specialized divisions spanning digital commerce, healthcare facilitation, education consultancy, hospitality, real estate, and digital technology. The group’s published tagline is “Diverse Expertise. One Vision for Progress.”',
      category: 'About TGR',
      keywords: 'tgr, about, group, who we are, tololus',
      related_link: '/about',
      related_label: 'About TGR',
      sort_order: 10,
    },
    {
      question: 'Which sectors does TGR operate in?',
      answer:
        'TGR’s six business divisions cover digital commerce (TOSTOM), healthcare facilitation (MODOOBA), education consultancy (TGR Educational Consults), hospitality (Nature Delight), real estate (TOLO’LUS REALTA), and digital technology solutions.',
      category: 'About TGR',
      keywords: 'sectors, divisions, businesses, industries',
      related_link: '/businesses',
      related_label: 'Our businesses',
      sort_order: 20,
    },
    {
      question: 'How are the six businesses connected?',
      answer:
        'Each division focuses on its own sector while forming part of the wider TGR group. Visitors can explore every division from the Our Businesses section of the website and enquire about a specific division through the contact form.',
      category: 'About TGR',
      keywords: 'connected, group, divisions, structure',
      related_link: '/businesses',
      related_label: 'Browse businesses',
      sort_order: 30,
    },
    {
      question: 'Where is TGR located?',
      answer:
        'TGR’s published business address is Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory, Nigeria. Contact hours shown on the site are weekdays 9:00 AM – 5:00 PM WAT, with weekends by appointment.',
      category: 'About TGR',
      keywords: 'location, address, abuja, office, nigeria',
      related_link: '/contact',
      related_label: 'Contact details',
      sort_order: 40,
    },
    {
      question: 'How can I contact the group?',
      answer:
        'Use the Contact page to send an enquiry, or reach the published email and phone listed in site settings (currently info@tololus.com). Select the relevant business division and enquiry type so your message can be routed appropriately.',
      category: 'About TGR',
      keywords: 'contact, email, phone, reach us',
      related_link: '/contact',
      related_label: 'Contact us',
      sort_order: 50,
    },
    {
      question: 'How do I enquire about a specific division?',
      answer:
        'Open the Contact page, choose the business division you need (for example TOSTOM, MODOOBA, or Partnerships), select an enquiry type, and describe your request. You can also browse a division page first and start an enquiry from there.',
      category: 'Our Businesses',
      keywords: 'enquire, division, contact form, business',
      related_link: '/contact',
      related_label: 'Send an enquiry',
      sort_order: 60,
    },
    {
      question: 'What does each business division provide?',
      answer:
        'TOSTOM focuses on digital commerce experiences; MODOOBA on healthcare facilitation and coordination; TGR Educational Consults on education pathways and related guidance; Nature Delight on hospitality; TOLO’LUS REALTA on real estate; and Digital Solutions on technology services. Each public business page summarises focus areas and value points.',
      category: 'Our Businesses',
      keywords: 'tostom, modooba, education, hospitality, realta, digital',
      related_link: '/businesses',
      related_label: 'View all businesses',
      sort_order: 70,
    },
    {
      question: 'Where can I find more information about a business?',
      answer:
        'Visit Our Businesses and open the individual division page for an overview, focus items, and related content. For a specific request, submit an enquiry naming that division.',
      category: 'Our Businesses',
      keywords: 'business page, division page, more information',
      related_link: '/businesses',
      related_label: 'Our businesses',
      sort_order: 80,
    },
    {
      question: 'Does TGR operate outside Nigeria?',
      answer:
        'The public website presents TGR with a Nigeria business address and services that may involve international study pathways or broader digital experiences depending on the division. Specific geographic coverage for any engagement should be confirmed directly with the relevant TGR team through an enquiry.',
      category: 'Our Businesses',
      keywords: 'international, outside nigeria, locations, coverage',
      related_link: '/contact',
      related_label: 'Ask the team',
      sort_order: 90,
    },
    {
      question: 'Can I partner with TGR?',
      answer:
        'Yes. Partnership enquiries are welcome. Use the contact form with the Partnerships division or the Partner With Us navigation option, and describe the opportunity you have in mind.',
      category: 'Partnerships',
      keywords: 'partner, partnership, collaboration, proposal',
      related_link: '/contact?division=Partnerships',
      related_label: 'Start a partnership enquiry',
      sort_order: 100,
    },
    {
      question: 'What types of partnership enquiries are accepted?',
      answer:
        'The contact form supports partnership and business-opportunity enquiry types, as well as division-specific requests. Share enough context for the appropriate team to understand the opportunity. Acceptance of any proposal is not guaranteed.',
      category: 'Partnerships',
      keywords: 'partnership types, business opportunity, collaborate',
      related_link: '/contact',
      related_label: 'Contact form',
      sort_order: 110,
    },
    {
      question: 'How do I submit a partnership proposal?',
      answer:
        'Submit a partnership enquiry through the Contact page. Include your organisation name, the relevant TGR division if known, a clear subject, and a message outlining the proposal. Avoid sending highly sensitive credentials through the public form.',
      category: 'Partnerships',
      keywords: 'submit proposal, partnership form, how to partner',
      related_link: '/contact',
      related_label: 'Submit an enquiry',
      sort_order: 120,
    },
    {
      question: 'What information should a proposal contain?',
      answer:
        'Helpful proposals typically include who you are, what you are proposing, which TGR division it relates to, and how to reach you. There is no fixed proposal template on the public site—clarity and relevance matter more than format.',
      category: 'Partnerships',
      keywords: 'proposal content, what to include, partnership message',
      related_link: '/contact',
      related_label: 'Contact us',
      sort_order: 130,
    },
    {
      question: 'Is MODOOBA a hospital?',
      answer:
        'No. MODOOBA Healthcare Service is a facilitation and coordination service that helps people navigate healthcare options through professional partnerships. It is not a hospital or clinical provider.',
      category: 'Healthcare',
      keywords: 'modooba, hospital, clinic, healthcare',
      related_link: '/businesses/modooba-healthcare',
      related_label: 'MODOOBA overview',
      sort_order: 140,
    },
    {
      question: 'Does MODOOBA provide medical diagnoses or treatment?',
      answer:
        'Website content about MODOOBA is general information only and does not constitute medical diagnosis or treatment. MODOOBA is presented as a facilitation service, not as a clinical care provider. Always consult qualified healthcare professionals for personal medical decisions.',
      category: 'Healthcare',
      keywords: 'diagnosis, treatment, medical advice, modooba',
      related_link: '/terms#healthcare-disclaimer',
      related_label: 'Healthcare disclaimer',
      sort_order: 150,
    },
    {
      question: 'How do I make a healthcare-facilitation enquiry?',
      answer:
        'Use the Contact page, select MODOOBA Healthcare Service as the business division, choose an appropriate enquiry type, and describe what you need help navigating. Do not submit medical records or emergency details through the public form.',
      category: 'Healthcare',
      keywords: 'healthcare enquiry, modooba contact, facilitation',
      related_link: '/contact',
      related_label: 'Contact MODOOBA via form',
      sort_order: 160,
    },
    {
      question: 'What should I do in a medical emergency?',
      answer:
        'Contact appropriate local emergency services immediately. The TGR website, contact form, and support tickets are not emergency services and should not be used for urgent medical care.',
      category: 'Healthcare',
      keywords: 'emergency, urgent, ambulance, crisis',
      related_link: '/terms#healthcare-disclaimer',
      related_label: 'Read the disclaimer',
      sort_order: 170,
    },
    {
      question: 'How do I create an account?',
      answer:
        'Open the Create an account page, enter your name, email, and password, optionally mark that you are registering to apply for jobs, and accept the Terms of Use and Privacy Policy. Public registration creates a registered-user or job-applicant account. Staff accounts are invitation-only.',
      category: 'Accounts and Services',
      keywords: 'register, sign up, create account, registration',
      related_link: '/register',
      related_label: 'Create an account',
      sort_order: 180,
    },
    {
      question: 'How do I reset my password?',
      answer:
        'On the sign-in page, choose Forgot password, enter your email, and follow the reset link if an account exists for that address. Reset links expire after a limited time for security.',
      category: 'Accounts and Services',
      keywords: 'password, reset, forgot password, login',
      related_link: '/forgot-password',
      related_label: 'Reset password',
      sort_order: 190,
    },
    {
      question: 'How do I verify my email?',
      answer:
        'After registration, a verification email may be sent when email delivery is configured. Open the link in that message to verify your address. If you did not receive it, check spam folders or contact us for help.',
      category: 'Accounts and Services',
      keywords: 'verify email, verification, confirm email',
      related_link: '/verify-email',
      related_label: 'Email verification',
      sort_order: 200,
    },
    {
      question: 'How do I update my profile?',
      answer:
        'After signing in, use your account profile controls in the management app to update details such as name or phone. Role and permission changes are managed by administrators, not by self-service role selection.',
      category: 'Accounts and Services',
      keywords: 'profile, update details, phone, name',
      related_link: '/login',
      related_label: 'Sign in',
      sort_order: 210,
    },
    {
      question: 'How do I close my account?',
      answer:
        'Account holders can request closure or deactivation by contacting TGR. Staff accounts are generally managed by administrators. Retention of some records may still apply as described in the Privacy Policy.',
      category: 'Accounts and Services',
      keywords: 'close account, delete account, deactivate',
      related_link: '/contact',
      related_label: 'Request account help',
      sort_order: 220,
    },
    {
      question: 'How is my information protected?',
      answer:
        'The platform uses measures such as hashed passwords, signed session cookies, capability-based access controls, and authorised download routes for private files. No system is perfectly secure. Read the Privacy Policy for a fuller explanation of data handling and your rights.',
      category: 'Accounts and Services',
      keywords: 'security, protection, password, privacy',
      related_link: '/privacy',
      related_label: 'Privacy Policy',
      sort_order: 230,
    },
    {
      question: 'Where can I view vacancies?',
      answer:
        'Open the Careers page to see published vacancies. Each listing includes a detail page where you can learn more and apply.',
      category: 'Careers and Recruitment',
      keywords: 'jobs, vacancies, careers, openings',
      related_link: '/careers',
      related_label: 'View careers',
      sort_order: 240,
    },
    {
      question: 'How do I submit an application?',
      answer:
        'Open a published vacancy, complete the application form with your name, email, optional phone and cover letter, and upload a CV if requested. You may apply as a guest or while signed in as an applicant.',
      category: 'Careers and Recruitment',
      keywords: 'apply, application, cv, resume, submit',
      related_link: '/careers',
      related_label: 'Browse roles',
      sort_order: 250,
    },
    {
      question: 'What document formats are accepted for CVs?',
      answer:
        'CV uploads accept PDF, DOC, DOCX, JPEG, PNG, and WebP files within the platform’s private upload size limits. Do not upload files that contain unrelated sensitive credentials.',
      category: 'Careers and Recruitment',
      keywords: 'cv format, pdf, docx, upload, resume',
      related_link: '/careers',
      related_label: 'Careers',
      sort_order: 260,
    },
    {
      question: 'How do I check my application status?',
      answer:
        'Application statuses are managed internally by authorised recruitment staff. If you applied while signed in, you may receive in-app notifications when status changes. There is no public applicant portal that guarantees live status for guest applications—contact TGR if you need an update on a specific submission.',
      category: 'Careers and Recruitment',
      keywords: 'application status, tracking, hired, interview',
      related_link: '/contact',
      related_label: 'Ask about an application',
      sort_order: 270,
    },
    {
      question: 'Does submitting an application guarantee employment?',
      answer:
        'No. Publishing a vacancy or receiving an application does not create an employment relationship and does not guarantee an interview or offer. Roles may change or close during the process.',
      category: 'Careers and Recruitment',
      keywords: 'guarantee, employment, offer, interview',
      related_link: '/terms#recruitment-and-employment',
      related_label: 'Recruitment terms',
      sort_order: 280,
    },
    {
      question: 'How do I submit a general enquiry?',
      answer:
        'Use the Contact page enquiry form. Provide your name, email, the relevant division, enquiry type, subject, and message, and accept the privacy acknowledgement. A honeypot field is used to reduce spam; genuine users can ignore hidden fields.',
      category: 'Support and Enquiries',
      keywords: 'enquiry, contact form, message, support',
      related_link: '/contact',
      related_label: 'Contact us',
      sort_order: 290,
    },
    {
      question: 'How do I submit or follow a support ticket?',
      answer:
        'Registered users with ticket access can open and follow tickets from the management app after signing in. Tickets may include message threads and authorised attachments. Public visitors without an account should use the Contact page for enquiries.',
      category: 'Support and Enquiries',
      keywords: 'ticket, support ticket, helpdesk, status',
      related_link: '/login',
      related_label: 'Sign in for tickets',
      sort_order: 300,
    },
    {
      question: 'What information should I avoid submitting?',
      answer:
        'Do not send passwords, payment card numbers, medical records, or other highly sensitive credentials through public enquiry forms or ordinary ticket messages unless a secure, purpose-built process asks for a specific document.',
      category: 'Support and Enquiries',
      keywords: 'sensitive, password, card, medical records, safety',
      related_link: '/privacy',
      related_label: 'Privacy guidance',
      sort_order: 310,
    },
    {
      question: 'How do I report suspicious account activity?',
      answer:
        'If you suspect unauthorised access, change your password if you can and contact TGR immediately using the published contact email or Contact page. Include your account email and a brief description of what you observed—without sharing your password.',
      category: 'Support and Enquiries',
      keywords: 'suspicious, breach, hacked, unauthorized access',
      related_link: '/contact',
      related_label: 'Report an issue',
      sort_order: 320,
    },
    {
      question: 'How does TGR use personal information?',
      answer:
        'Personal information is used to respond to enquiries, operate accounts, review applications, support authorised internal operations, and secure the platform, as described in the Privacy Policy. The policy is based on actual product data flows.',
      category: 'Privacy and Security',
      keywords: 'personal data, use of information, gdpr, ndpa',
      related_link: '/privacy',
      related_label: 'Privacy Policy',
      sort_order: 330,
    },
    {
      question: 'How can I request access, correction, or deletion?',
      answer:
        'Email the privacy contact address published in the Privacy Policy (currently info@tololus.com) with enough detail for us to locate your information. Identity verification may be required. Legal limits can apply to some requests.',
      category: 'Privacy and Security',
      keywords: 'access request, correction, deletion, rights',
      related_link: '/privacy#contact-and-complaints',
      related_label: 'Privacy contact',
      sort_order: 340,
    },
    {
      question: 'Where can I read the Privacy Policy and Terms?',
      answer:
        'The Privacy Policy and Terms of Use are available from the website footer and as dedicated legal pages. Registration also requires accepting the current versions of both documents.',
      category: 'Privacy and Security',
      keywords: 'privacy policy, terms of use, legal',
      related_link: '/privacy',
      related_label: 'Privacy Policy',
      sort_order: 350,
    },
    {
      question: 'How do I report a privacy concern?',
      answer:
        'Contact TGR using the privacy contact details in the Privacy Policy. If you are not satisfied with the response, you may also lodge a complaint with the Nigeria Data Protection Commission through its official channels.',
      category: 'Privacy and Security',
      keywords: 'privacy complaint, ndpc, data protection, concern',
      related_link: '/privacy#contact-and-complaints',
      related_label: 'How to complain',
      sort_order: 360,
    },
  ];

  await knex('faqs').del();
  const now = knex.fn.now();
  await knex('faqs').insert(
    faqs.map((faq) => ({
      ...faq,
      slug: slugify(faq.question),
      published: true,
      created_at: now,
      updated_at: now,
    }))
  );
};
