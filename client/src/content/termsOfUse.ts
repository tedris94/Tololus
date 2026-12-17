/**
 * Maintainable Terms of Use for Tololus Global Resources.
 * Based on audited website and platform behaviour.
 * LEGAL_REVIEW_NOTES list items requiring counsel confirmation.
 */

import {
  LegalMeta,
  LegalSection,
  LegalSummaryItem,
  siteLegalContact,
} from './legalShared';

export const termsMeta: LegalMeta = {
  effectiveDate: null,
  lastUpdated: null,
  version: '1.0',
};

export const termsIntro =
  'These terms govern access to and use of the Tololus Global Resources website, online accounts and related digital services.';

export const termsCompanionNote =
  'Please read these terms carefully before using the website or creating an account.';

export const termsSummary: LegalSummaryItem[] = [
  {
    label: 'Lawful use',
    text: 'Use the website and related services lawfully, respectfully, and only for their intended purposes.',
  },
  {
    label: 'Account security',
    text: 'If you register or accept a staff invitation, keep your credentials confidential and tell us about suspected misuse.',
  },
  {
    label: 'Accurate submissions',
    text: 'Submit only information you are authorised to provide through enquiries, applications, tickets, and uploads.',
  },
  {
    label: 'General information',
    text: 'Public website content is general information and is not medical, legal, financial, or other professional advice tailored to you.',
  },
  {
    label: 'Our content',
    text: 'TGR branding, site design, and published materials remain protected. Limited personal viewing is allowed; unauthorised reuse is not.',
  },
  {
    label: 'Privacy',
    text: 'How we handle personal information is explained in the Privacy Policy, not repeated in full here.',
  },
];

export const termsSections: LegalSection[] = [
  {
    id: 'about-these-terms',
    number: '1',
    title: 'About these terms',
    content: [
      'These Terms of Use (“Terms”) set out the rules for accessing and using the public website operated under the name Tololus Global Resources (“TGR”, “we”, “us”), including public pages, careers features, contact forms, and authenticated online accounts for registered users, applicants, and invited staff.',
      'In these Terms, “you” means any visitor or account holder. The organisation presented on this website is Tololus Global Resources. The registered legal entity name and registration number should be confirmed by TGR’s advisers and updated here when verified.',
      'By browsing the public website you agree to use it in accordance with these Terms, to the extent permitted by applicable law. Creating an account requires affirmative acceptance of the current Terms version (and acknowledgement of the Privacy Policy) at registration. Acceptance wording and enforceability should be confirmed by legal counsel.',
      'These Terms are an informational product implementation based on current functionality. They are not a certificate that the wording is complete or enforceable without professional legal review.',
    ],
  },
  {
    id: 'eligibility',
    number: '2',
    title: 'Eligibility',
    content: [
      'The website and management platform are intended for business, careers, and professional audiences.',
      'A specific minimum age for account registration or job applications is not stated here pending confirmation against applicable Nigerian law and TGR policy. Do not create an account or submit applications if you are not legally able to form the relevant agreement.',
      'If you use the website or create an account on behalf of an organisation, you represent that you have authority to bind that organisation to these Terms for that use.',
    ],
  },
  {
    id: 'account-registration',
    number: '3',
    title: 'Account registration',
    content: [
      'Public self-registration creates a low-privilege account (registered user or job applicant). Staff accounts are created by invitation from authorised administrators and are accepted when the invitee sets a password.',
      'You must provide accurate, current information when registering or accepting an invitation, and keep your profile details reasonably up to date.',
      'You are responsible for safeguarding your password and for activity that occurs under your account. Do not share credentials or allow others to use your account without authorisation.',
      'If you suspect unauthorised access, change your password if you can and contact us using the details in section 20.',
      'We may ask you to verify your email address or take other reasonable steps to confirm account ownership where needed for security.',
      'Registration or invitation acceptance does not guarantee access to every module. Access depends on assigned roles and capabilities (for example CMS, HR, recruitment, or support).',
    ],
  },
  {
    id: 'acceptable-use',
    number: '4',
    title: 'Acceptable use',
    content: [
      'You must use the website and related services lawfully and respectfully. Without limiting that duty, you must not:',
    ],
    subsections: [
      {
        title: 'Prohibited conduct',
        content: [
          'Commit fraud, impersonate another person or organisation, or misrepresent your identity or authority.',
          'Attempt unauthorised access to accounts, systems, private files, or data that you are not permitted to see.',
          'Introduce malware, harmful code, or other material intended to disrupt or damage systems.',
          'Use automated scraping, bulk harvesting, or similar methods in a way that disrupts services or bypasses rate limits or security controls.',
          'Circumvent authentication, capability checks, or private-file download controls.',
          'Harass, threaten, or abuse other users or TGR staff.',
          'Submit illegal, infringing, defamatory, or otherwise unlawful content.',
          'Send spam or use enquiry, ticket, or application channels for unsolicited bulk messaging.',
          'Misuse support or enquiry systems (for example repeated fake submissions or honeypot abuse patterns).',
          'Upload highly sensitive information (such as medical records or financial credentials) through public forms where it was not requested through a secure, purpose-built process.',
          'Interfere with website availability or other users’ access.',
          'Use another person’s account without authorisation.',
        ],
      },
    ],
  },
  {
    id: 'user-submissions',
    number: '5',
    title: 'User submissions',
    content: [
      'You may submit content through contact and enquiry forms, support tickets and messages, job applications (including CVs), profile updates, and—where you are an authorised staff user—CMS or HR uploads and related platform records.',
      'You must have the right to submit that content, and it must be accurate and lawful to the best of your knowledge.',
      'These Terms do not transfer ownership of your CVs, private employee documents, or private communications to TGR merely because you uploaded or sent them. You retain ownership of your content subject to the rights needed for us to operate the services.',
      'By submitting content, you grant TGR a limited permission to receive, store, process, display internally to authorised staff, and respond to that content as needed to provide the relevant service (for example reviewing an application or resolving a ticket).',
      'Personal information in submissions is handled under our Privacy Policy and any notice shown at the point of collection. See the Privacy Policy for details.',
    ],
  },
  {
    id: 'recruitment-and-employment',
    number: '6',
    title: 'Recruitment and employment services',
    content: [
      'Job vacancies published on the careers pages describe opportunities that may be available. Listing a role does not guarantee that the role will remain open or that any applicant will be hired.',
      'Submitting an application does not create an employment relationship or entitle you to an interview or offer.',
      'Where lawful and appropriate, TGR may verify information you provide as part of recruitment.',
      'Vacancies may be edited, paused, or closed. Application statuses (such as submitted, screening, interview, offer, hired, rejected, or withdrawn) may change as the process progresses.',
      'Applicants must provide accurate information and must not upload documents they are not authorised to share.',
      'Applicant personal information is handled under the Privacy Policy. If a separate Applicant Privacy Notice is published later, that notice will apply to the extent it covers recruitment.',
    ],
  },
  {
    id: 'support-tickets-and-enquiries',
    number: '7',
    title: 'Support tickets and enquiries',
    content: [
      'When you send an enquiry or open a support ticket, provide accurate information so we can respond appropriately.',
      'We aim to review messages in a reasonable time, but the current product does not publish a guaranteed response-time service level. Do not rely on the website for emergency assistance.',
      'Enquiries may be assigned, marked as spam, noted internally, or converted into tickets. Tickets may be reassigned, updated, resolved, or closed after handling.',
      'Do not misuse ticket or enquiry channels. Never submit passwords, payment card numbers, or other highly sensitive credentials in ticket messages or public forms.',
    ],
  },
  {
    id: 'healthcare-disclaimer',
    number: '8',
    title: 'Healthcare disclaimer',
    content: [
      'Website content about healthcare topics, including content related to MODOOBA Healthcare Service, is general information only.',
      'MODOOBA Healthcare Service is presented as a healthcare facilitation and coordination service. It is not described on this website as a hospital, clinic, emergency service, or clinical care provider.',
      'Nothing on this website constitutes medical diagnosis, treatment, or a promise of medical outcomes. Always consult qualified healthcare professionals for personal medical decisions.',
      'If you are experiencing a medical emergency, contact appropriate local emergency services immediately. Do not use website forms or tickets for emergency care.',
      'Statements about specific licences, clinical partnerships, or regulated healthcare status should only be relied on if separately confirmed by TGR in a contract or official notice. Do not assume such details from marketing pages alone.',
    ],
  },
  {
    id: 'professional-information-disclaimer',
    number: '9',
    title: 'Professional-information disclaimer',
    content: [
      'Articles, business descriptions, insights, FAQs, and other public website materials are provided for general information about TGR and its divisions.',
      'Unless you have a separate written agreement with TGR for tailored services, website content does not constitute legal advice, financial advice, medical advice, investment advice, or professional consultancy prepared specifically for you.',
      'If TGR contracts with you to provide a specific service, the terms of that contract govern that engagement and are not replaced by these website Terms.',
    ],
  },
  {
    id: 'intellectual-property',
    number: '10',
    title: 'Intellectual property',
    content: [
      'Unless otherwise stated, TGR (or its licensors) own or are authorised to use the website’s branding, logos, layout and design, text, graphics, software interfaces, and published articles or resources.',
      'You may view and use the public website for personal, non-commercial purposes such as learning about TGR, contacting us, or applying for roles.',
      'You must not copy, modify, distribute, sell, scrape for republication, or use TGR branding in a misleading way without prior written permission, except as allowed by mandatory law (for example limited quotation for fair criticism where applicable).',
      'These Terms do not claim ownership of third-party trademarks that may appear for identification, or of content you lawfully own and submit (see section 5).',
    ],
  },
  {
    id: 'third-party-services-and-links',
    number: '11',
    title: 'Third-party services and links',
    content: [
      'The website may link to external websites, map providers, or social networks. Those services have their own terms and privacy practices.',
      'A link does not necessarily mean endorsement. TGR does not control third-party availability, accuracy, or content.',
      'Depending on how TGR deploys the platform, hosting, database, file storage, and optional email (SMTP) providers may process technical or message data on TGR’s behalf. Provider identities depend on the deployment environment and are not hard-coded in these Terms.',
    ],
  },
  {
    id: 'website-availability',
    number: '12',
    title: 'Website availability',
    content: [
      'We aim to keep the website and related services available and useful, but we do not guarantee uninterrupted or error-free operation.',
      'Features may change, be suspended temporarily for maintenance, or be updated as the product evolves.',
      'Information on the site may occasionally contain errors or become out of date. We may correct or update content when we become aware of issues.',
      'Nothing in this section is intended to override specific availability commitments in a separate paid service contract, if you have one.',
    ],
  },
  {
    id: 'suspension-and-termination',
    number: '13',
    title: 'Suspension and termination',
    content: [
      'We may restrict, suspend, or terminate access to accounts or parts of the platform where reasonably necessary, including where we believe there is a breach of these Terms, a security risk, fraud or illegal activity, abuse of users or staff, or a legal or regulatory requirement.',
      'Account status in the product may include active, invited, or suspended states. Suspended or inactive accounts cannot use authenticated features while restricted.',
      'You may stop using the public website at any time. Account holders may request closure or deactivation by contacting us; staff accounts are generally managed through administrators. Closure processes and data retention are also subject to the Privacy Policy and legal obligations.',
      'There is no automatic “extended inactivity” deletion policy coded as a published rule in the current product; any such policy should be added here only if TGR adopts and implements it.',
    ],
  },
  {
    id: 'disclaimers',
    number: '14',
    title: 'Disclaimers',
    content: [
      'Public website information is provided for general informational purposes about TGR and its divisions.',
      'To the fullest extent permitted by applicable law, and without excluding rights that cannot lawfully be excluded, the website and related free informational services are provided on an “as available” basis.',
      'We do not claim that the website is entirely free of errors, continuously available, or immune from security incidents. See also the Privacy Policy regarding security measures.',
      'This section is subject to legal review for consumer and other mandatory protections under Nigerian law.',
    ],
  },
  {
    id: 'limitation-of-liability',
    number: '15',
    title: 'Limitation of liability',
    content: [
      'Subject to mandatory law, TGR is not liable for losses arising solely from your use of, or inability to use, the public website; temporary interruptions or maintenance; reliance on general informational content; or third-party websites linked from the site, except to the extent liability cannot lawfully be limited or excluded.',
      'Nothing in these Terms excludes or limits liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be limited or excluded under applicable law.',
      'No monetary liability cap is stated here because none has been approved for publication. Counsel should draft jurisdiction-appropriate liability wording before treating this section as final.',
      'If you have a separate written contract with TGR for paid services, that contract’s liability terms prevail for those services.',
    ],
  },
  {
    id: 'indemnity',
    number: '16',
    title: 'Indemnity',
    content: [
      'Where appropriate under applicable law, you agree to be responsible for losses TGR reasonably suffers arising from your unlawful use of the website, your breach of these Terms, or content you submit that you were not authorised to provide, except to the extent caused by TGR’s own unlawful conduct.',
      'This indemnity wording is intentionally limited and must be reviewed by counsel for suitability under Nigerian law and TGR’s actual services. An excessively broad indemnity is not intended.',
    ],
  },
  {
    id: 'privacy-and-data-protection',
    number: '17',
    title: 'Privacy and data protection',
    content: [
      'Personal information is handled according to our Privacy Policy and any additional notice presented when we collect specific information.',
      'These Terms do not replace the Privacy Policy. Please read the Privacy Policy for details on collection, use, sharing, rights, and contact routes for privacy requests.',
    ],
  },
  {
    id: 'changes-to-these-terms',
    number: '18',
    title: 'Changes to these terms',
    content: [
      'We may update these Terms to reflect product changes, legal requirements, or organisational decisions.',
      'The current version will be published on this page. When effective and last-updated dates are approved, they will appear in the document metadata. The document version number helps identify which Terms were accepted at registration.',
      'Material changes may be highlighted on this page. For registered services, we may require fresh affirmative acceptance of a new Terms version where legally appropriate. The current product does not automatically email all users when these Terms change.',
    ],
  },
  {
    id: 'governing-law-and-disputes',
    number: '19',
    title: 'Governing law and disputes',
    content: [
      'TGR’s published business address is in Abuja, Federal Capital Territory, Nigeria. These Terms are intended to be read in connection with Nigerian law, subject to confirmation by qualified counsel of the correct governing law, competent courts, and any mandatory consumer protections.',
      'No arbitration body, exclusive court venue, or mandatory dispute procedure is designated in this document because those choices have not been verified for publication.',
      'If a dispute arises, contact us first using the details in section 20 so we can try to resolve it. Formal dispute procedures should follow applicable law and any counsel-approved clause added later.',
    ],
  },
  {
    id: 'contact-information',
    number: '20',
    title: 'Contact information',
    content: [
      `Organisation (as displayed on this website): ${siteLegalContact.organisationDisplayName}.`,
      `Email: ${siteLegalContact.email}.`,
      `Telephone: ${siteLegalContact.phone}.`,
      `Postal / business address: ${siteLegalContact.address}.`,
      'For questions about these Terms, email the address above or use the contact page. Do not use public forms to send unnecessary sensitive attachments.',
    ],
  },
];

export const TERMS_LEGAL_REVIEW_NOTES = [
  'Confirm registered legal entity name and registration number for section 1 and contact block.',
  'Approve effectiveDate and lastUpdated in termsMeta (currently null).',
  'Confirm eligibility / minimum age policy for accounts and applications.',
  'Review acceptance language for browsing vs registration under Nigerian law.',
  'Draft final limitation of liability and indemnity clauses; do not invent liability caps.',
  'Confirm governing law, courts, and dispute procedure for section 19.',
  'Confirm or replace placeholder-looking phone number if not a live contact line.',
  'Align healthcare disclaimer with any regulated-service contracts for MODOOBA.',
  'Decide whether invite acceptance and career applications should also record Terms version.',
  'Define process for re-acceptance when Terms version increments.',
] as const;

export { siteLegalContact as termsContact };
