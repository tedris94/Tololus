/**
 * Maintainable Privacy Policy content for Tololus Global Resources.
 *
 * Statements below are based on audited application behaviour
 * (forms, auth, HR, recruitment, tickets, cookies, storage).
 * Items marked in LEGAL_REVIEW_NOTES require counsel confirmation
 * before treating them as final legal positions.
 */

export type PrivacyMeta = {
  /** ISO date YYYY-MM-DD — only set when counsel-approved */
  effectiveDate: string | null;
  /** ISO date YYYY-MM-DD — only set when counsel-approved */
  lastUpdated: string | null;
  /** Internal document version for this content source */
  version: string;
};

export type PrivacySection = {
  id: string;
  number: string;
  title: string;
  content: string[];
  subsections?: Array<{ title: string; content: string[] }>;
};

export type PrivacySummaryItem = {
  label: string;
  text: string;
};

export type PrivacyContact = {
  organisationDisplayName: string;
  privacyEmail: string;
  phone: string;
  address: string;
  contactPagePath: string;
};

/**
 * Dates intentionally null until approved by privacy counsel.
 * Version tracks this content document only.
 */
export const privacyMeta: PrivacyMeta = {
  effectiveDate: null,
  lastUpdated: null,
  version: '1.0',
};

/** Contact details mirrored from site settings seed / public footer. */
export const privacyContact: PrivacyContact = {
  organisationDisplayName: 'Tololus Global Resources',
  privacyEmail: 'info@tololus.com',
  phone: '+234 (0) 800 000 0000',
  address: 'Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory',
  contactPagePath: '/contact',
};

export const privacyIntro =
  'This policy explains how Tololus Global Resources collects, uses, stores and protects personal information when you use our website, contact us, apply for opportunities or interact with our services.';

export const privacyCompanionNote =
  'Please read this policy together with any additional privacy notice provided when we collect specific information from you.';

export const privacySummary: PrivacySummaryItem[] = [
  {
    label: 'What we collect',
    text: 'Contact and enquiry details, account information, job applications and CVs, support tickets, and limited technical data such as IP address and an essential session cookie when you sign in.',
  },
  {
    label: 'Why we use it',
    text: 'To respond to you, operate accounts, review applications, support employment and internal operations, secure the platform, and meet legal duties.',
  },
  {
    label: 'Who may receive it',
    text: 'Authorised TGR staff and roles with appropriate access, and service providers that host, store, or send email on our behalf when configured.',
  },
  {
    label: 'Your choices and rights',
    text: 'You may request access, correction, deletion where permitted, restriction, objection, withdrawal of consent where processing is consent-based, and account closure, subject to applicable law.',
  },
  {
    label: 'How to contact us',
    text: `Email ${privacyContact.privacyEmail} or use the contact details in section 17. You may also raise a complaint with the Nigeria Data Protection Commission.`,
  },
];

export const privacySections: PrivacySection[] = [
  {
    id: 'about-this-policy',
    number: '1',
    title: 'About this policy',
    content: [
      'This Privacy Policy describes how personal information is handled when you visit the Tololus Global Resources (TGR) public website, create or use an account, submit an enquiry, open a support ticket, apply for a role, or interact with the management platform used by authorised staff.',
      'In this policy, “we”, “us” and “TGR” refer to Tololus Global Resources as presented on this website. The registered legal entity name, registration number, and any appointment of a Data Protection Officer should be confirmed by TGR’s advisers and updated here when verified.',
      'This policy is written with reference to the Nigeria Data Protection Act, 2023 (NDPA) and related guidance from the Nigeria Data Protection Commission (NDPC). It is an informational description of current product behaviour and is not a certificate of legal compliance.',
      'If you interact with a specific TGR business division (for example healthcare facilitation, education consultancy, or e-commerce), additional notices may apply for that service. Prefer the notice provided at the point of collection when there is a conflict on a specific processing activity.',
    ],
  },
  {
    id: 'information-we-collect',
    number: '2',
    title: 'Information we collect',
    content: [
      'We only describe categories that the current platform is designed to collect. We do not knowingly collect payment card numbers, medical records, or government identity documents through the public website forms. Please do not submit highly sensitive information through public forms unless a secure, purpose-built process is provided.',
    ],
    subsections: [
      {
        title: 'Information you provide',
        content: [
          'Identity and contact information — such as name, email address, phone number, and organisation name when you enquire, register, apply for a role, or update your profile.',
          'Account information — email address, display name, optional phone number, account status, and role assignments managed by administrators for staff accounts.',
          'Authentication information — passwords are stored as irreversible hashes. We also store one-time tokens (hashed) for email verification, password reset, and staff invitation acceptance.',
          'Enquiry and communication content — subject, message, business division selected, enquiry type, and related admin notes created by staff responding to your enquiry.',
          'Support-ticket information — ticket reference, subject, description, message thread, priority/status, and any attachments authorised staff or requesters upload.',
          'Job application information — full name, email, phone, cover letter, CV/résumé file, application status history, and internal notes visible only to authorised recruitment staff.',
          'Employment and HR information (staff systems) — employee directory fields (for example name, work email, phone, department, position, hire date, employment status, work location), leave requests and balances, manager relationships, and optional fields such as date of birth or emergency contact where entered by authorised users.',
          'Uploaded documents — public marketing media (images) for the website CMS; private files such as CVs, employee documents, and ticket attachments stored for authorised download only.',
          'Marketing preferences — the current public site does not operate a separate marketing-preference centre. Consent to the privacy policy is required before submitting the enquiry form.',
        ],
      },
      {
        title: 'Information collected automatically',
        content: [
          'Technical information — for enquiries, the server may store the requester’s IP address to support security, abuse prevention, and diagnostics.',
          'Authentication/session cookie — when you sign in, an HTTP-only session cookie (default name `tololus_admin_token`, configurable) stores a signed session token so the platform can recognise your authenticated session.',
          'Server and security logs — standard application and hosting logs may record request metadata needed to operate and secure the service (for example timestamps and error diagnostics).',
          'The public client application does not use browser localStorage or sessionStorage for personal data in the current implementation, and no third-party analytics script (such as Google Analytics) was found in the audited codebase.',
        ],
      },
    ],
  },
  {
    id: 'how-information-is-collected',
    number: '3',
    title: 'How information is collected',
    content: [
      'We collect personal information through:',
      'Public and authenticated web forms — including the contact/enquiry form (with a privacy acknowledgement and an anti-spam honeypot field that is not stored as a genuine enquiry), account registration, password reset, invitation acceptance, career applications, leave requests, and ticket messages.',
      'Direct communication — when you email or call the contact details published on the site, or when staff record follow-up notes on enquiries and tickets.',
      'Account and staff administration — when an authorised administrator invites staff, assigns roles, or updates user and employee records.',
      'Job applications — when you apply via the careers pages, optionally while signed in as a registered applicant.',
      'Employee onboarding and HR workflows — when authorised HR users create employee profiles, upload documents, or process leave.',
      'Cookies and similar technologies — primarily the essential authentication cookie described in section 6.',
      'Automated systems — rate limiting, audit/activity logging, and private file storage associated with the relevant record.',
      'Authorised third parties — only where a configured service (for example an email delivery provider via SMTP) processes messages that include personal information such as your email address.',
    ],
  },
  {
    id: 'how-information-is-used',
    number: '4',
    title: 'How information is used',
    content: [
      'We use personal information for the following verified purposes:',
      'Providing the website and requested services — publishing content, receiving enquiries, and routing them to the appropriate division or staff.',
      'Managing accounts — registration, sign-in, email verification, password reset, profile updates, staff invitations, and role-based access.',
      'Responding to enquiries — reviewing messages, adding internal notes, assigning owners, marking spam, and converting an enquiry into a support ticket where appropriate.',
      'Processing support tickets — creating references, messaging, assigning agents, and attaching files.',
      'Managing job applications — receiving applications, reviewing CVs, updating pipeline status, and notifying authorised staff or applicants of status changes where the product sends notifications.',
      'Managing employment relationships — maintaining employee directories, documents, departments, and leave workflows for authorised users.',
      'Publishing and managing website content — CMS modules for businesses, insights, team, FAQs, media, navigation, and settings.',
      'Maintaining security and preventing abuse — authentication controls, capability checks, private-file authorisation, honeypot and rate limits, and audit/activity records.',
      'Meeting legal obligations — retaining records where the law requires, and responding to lawful requests.',
      'Improving services — using operational counts and authentic usage of platform modules (not fabricated analytics dashboards) to administer the system.',
      'Sending communications — transactional messages such as verification, password reset, or invitation emails when SMTP is configured; in-app notifications for events such as ticket updates, leave decisions, or role changes. We do not claim a marketing email broadcast system exists in the current product.',
    ],
  },
  {
    id: 'lawful-bases',
    number: '5',
    title: 'Lawful bases',
    content: [
      'Under the NDPA, processing of personal data generally requires a lawful basis. Depending on the activity, one or more of the following may apply. The mapping below is a product-informed starting point and must be confirmed by qualified counsel for TGR’s specific operations:',
      'Consent — for example, acknowledging the privacy policy before submitting the public enquiry form, or choosing to apply for a vacancy.',
      'Contractual necessity — where processing is needed to take steps at your request before entering a contract, or to perform a contract (for example operating a staff account you accepted by invitation, or handling an employment relationship).',
      'Legal obligation — where retention, disclosure, or record-keeping is required by applicable law.',
      'Legitimate interests — for example securing the website, preventing spam and fraud, administering internal operations, and improving service reliability, balanced against your rights and expectations.',
      'We do not treat consent as the basis for every processing activity. Where another basis is more appropriate, we rely on that basis.',
    ],
  },
  {
    id: 'cookies-and-analytics',
    number: '6',
    title: 'Cookies and analytics',
    content: [
      'The audited website uses a limited cookie footprint:',
      'Essential authentication/session cookie — after successful sign-in, the server sets an HTTP-only cookie (default name `tololus_admin_token`) containing a signed JWT. Attributes include `httpOnly`, `sameSite=lax`, `path=/`, a multi-day lifetime (default seven days), and `secure` in production. This cookie is required for authenticated sessions and is cleared on logout.',
      'Preference cookies — none were identified in the current client application.',
      'Analytics cookies — none were identified. No third-party analytics tags were found in the audited source.',
      'Third-party cookies — none are set by the TGR application code reviewed. External links (for example maps or social networks) may set their own cookies if you visit those sites.',
      'How to manage choices — you can clear cookies in your browser settings and sign out to remove the session cookie. Blocking the authentication cookie will prevent signed-in use of the management platform but should not block browsing the public marketing pages.',
      'There is currently no separate Cookie Policy page and no cookie-consent banner for non-essential cookies, because non-essential tracking cookies were not found. If analytics or marketing cookies are introduced later, this section and any consent mechanism should be updated together.',
    ],
  },
  {
    id: 'sharing-information',
    number: '7',
    title: 'Sharing information',
    content: [
      'Personal information may be accessed by or shared with:',
      'Authorised TGR staff and role holders — access is capability-based (for example CMS, HR, recruitment, support, or system administration).',
      'Service providers — hosting, database, file storage, and email (SMTP) providers that process data on our instructions when those services are configured. Provider names and locations depend on TGR’s deployment environment and should be listed once confirmed.',
      'Professional advisers — such as lawyers or auditors, where confidentiality obligations apply.',
      'Regulators or legal authorities — where disclosure is required by law or necessary to protect rights, safety, or security.',
      'Business successors — if TGR is involved in a reorganisation, merger, or similar transaction, information may transfer under appropriate safeguards as permitted by law.',
      'Based on the audited product, personal information submitted through the platform is not sold as a commercial data product. Staff should not use platform data for unrelated marketing lists without a lawful basis and appropriate notices.',
    ],
  },
  {
    id: 'international-transfers',
    number: '8',
    title: 'International transfers',
    content: [
      'TGR’s public contact address is in Abuja, Federal Capital Territory, Nigeria. The application can be hosted on infrastructure chosen by TGR (for example local or cloud hosting). Exact server regions, backup locations, and SMTP provider locations are environment-specific and are not hard-coded in this repository.',
      'If personal information is transferred outside Nigeria, TGR should ensure that appropriate safeguards required under the NDPA and NDPC guidance are in place. Those safeguards and destination countries should be documented here once verified by TGR and its advisers.',
      'Until hosting and processor locations are confirmed, assume that information may be processed wherever TGR’s chosen infrastructure and email providers operate, and contact us if you need current details for a specific request.',
    ],
  },
  {
    id: 'data-retention',
    number: '9',
    title: 'Data retention',
    content: [
      'We retain personal information only for as long as needed for the purposes described in this policy, including:',
      'Service and enquiry handling — retaining enquiries, notes, and related tickets while they remain relevant to ongoing communication, quality, or dispute management.',
      'Account relationships — retaining account records while the account is active and for a reasonable period afterwards for security and audit.',
      'Recruitment — retaining applications, CVs, and status history while a vacancy process is open and for a limited period afterwards for recruitment administration and legal defence, subject to TGR’s approved retention schedule.',
      'Employment obligations — retaining employee and leave records as required for HR administration and applicable employment or tax law.',
      'Security and audit — activity and audit logs that record actions in the management platform.',
      'Legal and regulatory obligations — longer retention where required.',
      'Exact day-count retention periods are not published here because they have not been verified as an approved organisational schedule in this project. When a schedule is approved, it should be reflected in this section or in a linked schedule.',
    ],
  },
  {
    id: 'information-security',
    number: '10',
    title: 'Information security',
    content: [
      'We apply organisational and technical measures appropriate to the platform, including:',
      'Password hashing for stored credentials; hashed one-time tokens for verification, reset, and invites.',
      'HTTP-only session cookies and role/capability checks on administrative APIs.',
      'Separation of public marketing uploads from private files (CVs, HR documents, ticket attachments) that require authorised download.',
      'Input validation, HTML sanitisation for certain rich-text fields, rate limiting on sensitive endpoints, and enquiry spam controls.',
      'Audit and activity logging of significant administrative actions.',
      'No security measure is perfect. We do not promise that unauthorised access, hardware failure, or other incidents are impossible. Please protect your password, use a unique password, sign out on shared devices, and contact us promptly if you suspect unauthorised access to your account.',
    ],
  },
  {
    id: 'individual-rights',
    number: '11',
    title: 'Individual rights',
    content: [
      'Subject to the NDPA and applicable exceptions, you may have the right to:',
      'Be informed about how your personal data is processed (including through this policy).',
      'Access personal data we hold about you.',
      'Request correction of inaccurate or incomplete personal data.',
      'Request deletion where legally permitted.',
      'Request restriction of processing in certain circumstances.',
      'Object to certain processing based on legitimate interests.',
      'Withdraw consent where processing is based on consent, without affecting prior lawful processing.',
      'Data portability where applicable under the NDPA.',
      'Close or deactivate an account where the product and law allow (staff accounts are generally managed through invitation and administrator controls).',
      'Lodge a complaint with TGR and/or the Nigeria Data Protection Commission.',
      'We may need to verify your identity before fulfilling a request. Some requests may be refused or limited where the law allows (for example to protect other people, trade secrets, or mandatory records). Specific statutory response deadlines should be confirmed by counsel before being published as guarantees.',
    ],
  },
  {
    id: 'childrens-privacy',
    number: '12',
    title: 'Children’s privacy',
    content: [
      'The TGR website and management platform are intended for business, careers, and professional audiences. They are not designed as services directed at children.',
      'We do not knowingly collect personal information from children through the public forms described in this policy. An exact minimum age threshold is not stated here pending legal confirmation for TGR’s services.',
      'If you believe a child has provided personal information to us, contact us using the details in section 17 so we can review and delete the information where appropriate.',
    ],
  },
  {
    id: 'recruitment-and-applicants',
    number: '13',
    title: 'Recruitment and applicants',
    content: [
      'When you apply for a vacancy on the careers pages, we collect the information listed in section 2, including any CV you upload.',
      'Applications are stored against the vacancy and reviewed by users with recruitment capabilities (for example HR roles). Internal notes are not shown to applicants through the public site.',
      'CV files are stored as private files and are available through authorised download routes rather than public URLs.',
      'Application status may move through stages such as submitted, screening, interview, offer, hired, rejected, or withdrawn. Status changes may create history records and in-app notifications.',
      'Retention of applicant data should follow TGR’s recruitment retention schedule once approved. Applicants may exercise the rights in section 11, subject to verification and legal limits.',
      'Because recruitment can involve substantial personal data, TGR should consider publishing a separate Applicant Privacy Notice with role-specific detail. Until that notice exists, this section is the primary public explanation.',
    ],
  },
  {
    id: 'employees-and-hr',
    number: '14',
    title: 'Employees and HR records',
    content: [
      'The management platform includes HR modules for departments, positions, employees, documents, and leave. Those modules are intended for authorised internal use.',
      'Employee personal data may include work identity and contact fields, organisational relationships, documents, and leave records. Some fields may be sensitive depending on what staff enter.',
      'Detailed rules for employee monitoring, payroll (out of scope of the current product), biometric attendance (not implemented), or special-category data should be set out in an internal Employee Privacy Notice rather than in this public policy.',
      'Staff should use HR modules only for legitimate employment purposes and in line with access controls assigned to their role.',
    ],
  },
  {
    id: 'external-links',
    number: '15',
    title: 'External links',
    content: [
      'Our website may link to external sites, map services, or social networks. Those services operate under their own privacy policies and terms. We are not responsible for their practices. Review their policies before providing personal information to them.',
    ],
  },
  {
    id: 'changes-to-this-policy',
    number: '16',
    title: 'Changes to this policy',
    content: [
      'We may update this Privacy Policy to reflect product changes, legal requirements, or organisational decisions.',
      'The current version will be published on this page. When effective and last-updated dates are approved, they will appear in the policy header metadata.',
      'Material changes should be communicated in a manner appropriate to the audience (for example a notice on this page). The current product does not automatically email all users when this policy changes, so please review this page periodically if you use our services regularly.',
    ],
  },
  {
    id: 'contact-and-complaints',
    number: '17',
    title: 'Contact and complaints',
    content: [
      `Organisation (as displayed on this website): ${privacyContact.organisationDisplayName}.`,
      `Privacy and general contact email: ${privacyContact.privacyEmail}.`,
      `Telephone: ${privacyContact.phone}.`,
      `Postal / business address: ${privacyContact.address}.`,
      'A dedicated Data Protection Officer (DPO) contact is not published here because an appointed DPO has not been verified in this project. If a DPO is appointed, their contact details should be added to this section.',
      'To exercise a privacy right or ask a question about this policy, email the address above with enough detail for us to locate your information (and avoid sending unnecessary sensitive attachments). You may also use the general contact page for non-sensitive queries.',
      'If you are not satisfied with our response, you may lodge a complaint with the Nigeria Data Protection Commission (NDPC), the supervisory authority established under the Nigeria Data Protection Act, 2023. Current public contact routes are published by the NDPC at https://www.ndpc.gov.ng/contact/ and breach/complaint reporting tools via the NDPC information portal linked from the NDPC website. Always confirm details on the NDPC’s official site, as contact channels may change.',
    ],
  },
];

/** Matters requiring qualified legal / privacy counsel before treating as final. */
export const LEGAL_REVIEW_NOTES = [
  'Confirm registered legal entity name, RC/BN number, and whether “Tololus Global Resources” is the controller’s legal name or a trading style.',
  'Approve effective date and last-updated date for display in privacyMeta (currently null so unverified dates are not shown).',
  'Confirm or replace placeholder-looking phone number if +234 (0) 800 000 0000 is not a live privacy contact line; designate a privacy@ mailbox if preferred over info@.',
  'Document hosting region(s), database location, backup location, and SMTP/email processor identity and country for sections 7–8.',
  'Approve a retention schedule with specific periods for enquiries, tickets, accounts, applications, CVs, HR files, and audit logs.',
  'Map each processing activity to a definitive NDPA lawful basis and record legitimate-interest assessments where used.',
  'Confirm children’s age threshold / age of digital consent guidance to apply for TGR services.',
  'Decide whether to appoint and publish a Data Protection Officer and NDPC registration status (do not invent registration numbers).',
  'Draft separate Applicant Privacy Notice and internal Employee Privacy Notice if counsel recommends them.',
  'Confirm NDPC complaint wording annually against https://www.ndpc.gov.ng/.',
  'Review “we do not sell personal data” against any future commercial data-sharing arrangements.',
  'If analytics, advertising, or non-essential cookies are added, update section 6 and implement an appropriate consent mechanism.',
] as const;
