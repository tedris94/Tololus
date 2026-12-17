#!/usr/bin/env node
/**
 * Seeds demo operational data so admin dashboard cards are non-zero.
 * Safe to re-run: uses marker codes / slugs / refs and skips duplicates.
 *
 * Usage: node scripts/seed-demo-dashboard.js
 */
require('dotenv').config();
const knexConfig = require('../server/knexfile.cjs');
const knex = require('knex')(knexConfig);

async function ensureDepartment(name, code) {
  let row = await knex('departments').where({ name }).first();
  if (!row) {
    const [id] = await knex('departments').insert({
      name,
      code,
      description: `${name} (demo)`,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    row = await knex('departments').where({ id }).first();
  }
  return row;
}

async function ensurePosition(departmentId, title) {
  let row = await knex('positions').where({ department_id: departmentId, title }).first();
  if (!row) {
    const [id] = await knex('positions').insert({
      department_id: departmentId,
      title,
      description: `${title} (demo)`,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    row = await knex('positions').where({ id }).first();
  }
  return row;
}

async function userByEmail(email) {
  return knex('users').where({ email: email.toLowerCase() }).first();
}

async function ensureEmployee({ code, email, first, last, deptId, posId, userId, managerId }) {
  let row = await knex('employees').where({ employee_code: code }).first();
  if (row) return row;
  const [id] = await knex('employees').insert({
    employee_code: code,
    user_id: userId || null,
    department_id: deptId,
    position_id: posId,
    manager_id: managerId || null,
    first_name: first,
    last_name: last,
    email,
    phone: '+2348000000000',
    hire_date: '2024-01-15',
    employment_status: 'active',
    work_location: 'Abuja',
    created_at: knex.fn.now(),
    updated_at: knex.fn.now(),
  });
  return knex('employees').where({ id }).first();
}

async function main() {
  const admin = await userByEmail('admin@tololus.com');
  const hrManager = await userByEmail('hr.manager@tololus.com');
  const deptManager = await userByEmail('dept.manager@tololus.com');
  const employeeUser = await userByEmail('employee@tololus.com');
  const contentMgr = await userByEmail('content.manager@tololus.com');
  const supportAgent = await userByEmail('support.agent@tololus.com');
  const applicant = await userByEmail('applicant@tololus.com');
  const registered = await userByEmail('user@tololus.com');

  if (!admin) throw new Error('admin@tololus.com missing — run seed-demo-users.js first');

  // --- Departments / positions ---
  const hrDept = await ensureDepartment('Human Resources', 'HR');
  const opsDept = await ensureDepartment('Operations', 'OPS');
  const contentDept = await ensureDepartment('Content & Communications', 'COMMS');
  const supportDept = await ensureDepartment('Customer Support', 'SUP');

  const hrPos = await ensurePosition(hrDept.id, 'HR Manager');
  const opsPos = await ensurePosition(opsDept.id, 'Operations Lead');
  const staffPos = await ensurePosition(opsDept.id, 'Operations Officer');
  const contentPos = await ensurePosition(contentDept.id, 'Content Manager');
  const supportPos = await ensurePosition(supportDept.id, 'Support Agent');

  // --- Active employees ---
  const mgrEmp = await ensureEmployee({
    code: 'DEMO-EMP-001',
    email: deptManager?.email || 'dept.manager@tololus.com',
    first: 'Amina',
    last: 'Bello',
    deptId: opsDept.id,
    posId: opsPos.id,
    userId: deptManager?.id,
  });
  const hrEmp = await ensureEmployee({
    code: 'DEMO-EMP-002',
    email: hrManager?.email || 'hr.manager@tololus.com',
    first: 'Chidi',
    last: 'Okeke',
    deptId: hrDept.id,
    posId: hrPos.id,
    userId: hrManager?.id,
  });
  const staffEmp = await ensureEmployee({
    code: 'DEMO-EMP-003',
    email: employeeUser?.email || 'employee@tololus.com',
    first: 'Fatima',
    last: 'Yusuf',
    deptId: opsDept.id,
    posId: staffPos.id,
    userId: employeeUser?.id,
    managerId: mgrEmp.id,
  });
  await ensureEmployee({
    code: 'DEMO-EMP-004',
    email: contentMgr?.email || 'content.manager@tololus.com',
    first: 'Ibrahim',
    last: 'Sule',
    deptId: contentDept.id,
    posId: contentPos.id,
    userId: contentMgr?.id,
  });
  await ensureEmployee({
    code: 'DEMO-EMP-005',
    email: supportAgent?.email || 'support.agent@tololus.com',
    first: 'Ngozi',
    last: 'Eze',
    deptId: supportDept.id,
    posId: supportPos.id,
    userId: supportAgent?.id,
  });

  await knex('departments').where({ id: opsDept.id }).update({ manager_employee_id: mgrEmp.id });
  await knex('departments').where({ id: hrDept.id }).update({ manager_employee_id: hrEmp.id });

  // --- Leave types + pending requests ---
  let annual = await knex('leave_types').where({ code: 'AL' }).first();
  if (!annual) annual = await knex('leave_types').where({ name: 'Annual Leave' }).first();
  if (!annual) {
    const [id] = await knex('leave_types').insert({
      name: 'Annual Leave',
      code: 'AL',
      default_days: 20,
      requires_approval: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    annual = await knex('leave_types').where({ id }).first();
  }

  const year = new Date().getFullYear();
  for (const emp of [staffEmp, mgrEmp, hrEmp]) {
    const bal = await knex('leave_balances')
      .where({ employee_id: emp.id, leave_type_id: annual.id, year })
      .first();
    if (!bal) {
      await knex('leave_balances').insert({
        employee_id: emp.id,
        leave_type_id: annual.id,
        year,
        entitled: 20,
        used: 2,
        pending: 3,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });
    }
  }

  const pendingLeaves = [
    {
      marker: 'DEMO leave staff annual',
      employee_id: staffEmp.id,
      days: 3,
      reason: 'Family visit (demo pending leave)',
      start: `${year}-04-10`,
      end: `${year}-04-12`,
    },
    {
      marker: 'DEMO leave manager annual',
      employee_id: mgrEmp.id,
      days: 2,
      reason: 'Personal appointment (demo pending leave)',
      start: `${year}-05-05`,
      end: `${year}-05-06`,
    },
    {
      marker: 'DEMO leave hr annual',
      employee_id: hrEmp.id,
      days: 5,
      reason: 'Annual rest (demo pending leave)',
      start: `${year}-06-01`,
      end: `${year}-06-05`,
    },
  ];
  for (const lr of pendingLeaves) {
    const exists = await knex('leave_requests').where({ reason: lr.marker }).first();
    if (exists) continue;
    await knex('leave_requests').insert({
      employee_id: lr.employee_id,
      leave_type_id: annual.id,
      start_date: lr.start,
      end_date: lr.end,
      days: lr.days,
      reason: lr.marker,
      status: 'pending',
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // --- Insight drafts ---
  const drafts = [
    {
      slug: 'demo-draft-hospitality-outlook',
      title: 'Hospitality outlook (draft)',
      category: 'Hospitality',
      excerpt: 'Draft insight for client review of Nature Delight positioning.',
      body: '<p>This is a <strong>demo draft</strong> insight used for dashboard testing. Not published.</p>',
    },
    {
      slug: 'demo-draft-education-pathways',
      title: 'Education pathways update (draft)',
      category: 'Education',
      excerpt: 'Draft article on consulting pathways for families.',
      body: '<p>Demo draft content for CMS publish workflow testing.</p>',
    },
    {
      slug: 'demo-draft-digital-checklist',
      title: 'Digital transformation checklist (draft)',
      category: 'Digital',
      excerpt: 'Internal draft checklist before publishing.',
      body: '<p>Demo draft — keep unpublished so Insight drafts card stays populated.</p>',
    },
  ];
  for (const d of drafts) {
    const exists = await knex('insights').where({ slug: d.slug }).first();
    if (exists) continue;
    await knex('insights').insert({
      ...d,
      published: false,
      published_at: null,
      author_id: contentMgr?.id || admin.id,
      tags: 'demo,draft',
      seo_title: d.title,
      seo_description: d.excerpt,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // --- Vacancy + new applications ---
  let vacancy = await knex('job_vacancies').where({ slug: 'demo-operations-officer' }).first();
  if (!vacancy) {
    const [vid] = await knex('job_vacancies').insert({
      slug: 'demo-operations-officer',
      title: 'Operations Officer (Demo)',
      department_id: opsDept.id,
      location: 'Abuja / Hybrid',
      employment_type: 'full_time',
      summary: 'Demo vacancy for recruitment testing.',
      description: '<p>Support day-to-day operations across TGR divisions. This is demo content.</p>',
      requirements: '<ul><li>2+ years operations experience</li><li>Strong communication</li></ul>',
      status: 'published',
      published_at: knex.fn.now(),
      created_by: hrManager?.id || admin.id,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    vacancy = await knex('job_vacancies').where({ id: vid }).first();
  }

  const apps = [
    {
      email: applicant?.email || 'applicant@tololus.com',
      full_name: 'Demo Applicant',
      user_id: applicant?.id || null,
      cover_letter: 'DEMO application — submitted status for dashboard card.',
    },
    {
      email: 'candidate.one@example.com',
      full_name: 'Kemi Adeyemi',
      user_id: null,
      cover_letter: 'DEMO application two — submitted.',
    },
    {
      email: 'candidate.two@example.com',
      full_name: 'Musa Ibrahim',
      user_id: null,
      cover_letter: 'DEMO application three — submitted.',
    },
  ];
  for (const a of apps) {
    const exists = await knex('job_applications')
      .where({ vacancy_id: vacancy.id, email: a.email, cover_letter: a.cover_letter })
      .first();
    if (exists) continue;
    const [aid] = await knex('job_applications').insert({
      vacancy_id: vacancy.id,
      user_id: a.user_id,
      full_name: a.full_name,
      email: a.email,
      phone: '+2348011111111',
      cover_letter: a.cover_letter,
      status: 'submitted',
      source: 'demo-seed',
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    await knex('application_status_history').insert({
      application_id: aid,
      from_status: null,
      to_status: 'submitted',
      changed_by: admin.id,
      note: 'Demo seed',
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // --- Open tickets ---
  const tickets = [
    {
      ref: 'TGR-DEMO-001',
      subject: 'Cannot upload CV on careers page (demo)',
      description: 'Demo open ticket for support testing.',
      status: 'open',
      priority: 'high',
      requester_id: registered?.id || null,
      requester_email: registered?.email || 'user@tololus.com',
      requester_name: registered?.name || 'Registered User',
      assignee_id: supportAgent?.id || null,
    },
    {
      ref: 'TGR-DEMO-002',
      subject: 'Partnership enquiry follow-up (demo)',
      description: 'Demo in-progress ticket linked to support workflow.',
      status: 'in_progress',
      priority: 'normal',
      requester_id: null,
      requester_email: 'partner.demo@example.com',
      requester_name: 'Demo Partner',
      assignee_id: supportAgent?.id || null,
    },
    {
      ref: 'TGR-DEMO-003',
      subject: 'Password reset email delayed (demo)',
      description: 'Demo pending ticket awaiting customer reply.',
      status: 'pending',
      priority: 'normal',
      requester_id: employeeUser?.id || null,
      requester_email: employeeUser?.email || 'employee@tololus.com',
      requester_name: employeeUser?.name || 'Demo Employee',
      assignee_id: supportAgent?.id || null,
    },
  ];
  for (const t of tickets) {
    const exists = await knex('tickets').where({ ref: t.ref }).first();
    if (exists) continue;
    const [tid] = await knex('tickets').insert({
      ...t,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    await knex('ticket_messages').insert({
      ticket_id: tid,
      author_id: t.requester_id || admin.id,
      body: 'Initial demo message for this ticket.',
      is_internal: false,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // --- New enquiries ---
  const enquiries = [
    {
      subject: 'DEMO: Healthcare facilitation for travel',
      message: 'Demo new enquiry for Modooba division.',
      business_division: 'Modooba Healthcare',
      enquiry_type: 'Service enquiry',
      email: 'patient.demo@example.com',
      name: 'Sarah Okon',
    },
    {
      subject: 'DEMO: Real estate consultation',
      message: 'Demo new enquiry for Tololus Realta.',
      business_division: 'Tololus Realta',
      enquiry_type: 'Consultation',
      email: 'investor.demo@example.com',
      name: 'James Ade',
    },
    {
      subject: 'DEMO: Education consulting for UK study',
      message: 'Demo new enquiry for educational consults.',
      business_division: 'TGR Educational Consults',
      enquiry_type: 'Service enquiry',
      email: 'parent.demo@example.com',
      name: 'Blessing Uche',
    },
    {
      subject: 'DEMO: Partnership with e-commerce brand',
      message: 'Demo partnership enquiry for Tostom.',
      business_division: 'Tostom Ecommerce',
      enquiry_type: 'Partnership',
      email: 'brand.demo@example.com',
      name: 'Tunde Lawal',
    },
  ];
  for (const e of enquiries) {
    const exists = await knex('enquiries').where({ subject: e.subject }).first();
    if (exists) continue;
    await knex('enquiries').insert({
      ...e,
      phone: '+2348022222222',
      organization: 'Demo Org',
      status: 'new',
      privacy_accepted: true,
      is_spam: false,
      assigned_to: supportAgent?.id || null,
      ip: '127.0.0.1',
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // --- Unread notifications for Site Admin ---
  const notes = [
    {
      type: 'leave.pending',
      title: 'Leave requests awaiting approval',
      body: 'Demo: 3 leave requests are pending review.',
      link: '/admin/leave',
    },
    {
      type: 'application.new',
      title: 'New job applications received',
      body: 'Demo: new applications on Operations Officer vacancy.',
      link: '/admin/applications',
    },
    {
      type: 'ticket.open',
      title: 'Open support tickets',
      body: 'Demo: support tickets need attention.',
      link: '/admin/tickets',
    },
    {
      type: 'enquiry.new',
      title: 'New website enquiries',
      body: 'Demo: fresh enquiries from the contact form.',
      link: '/admin/enquiries',
    },
  ];
  for (const n of notes) {
    const exists = await knex('notifications')
      .where({ user_id: admin.id, type: n.type, title: n.title })
      .whereNull('read_at')
      .first();
    if (exists) continue;
    await knex('notifications').insert({
      user_id: admin.id,
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      meta: JSON.stringify({ demo: true }),
      read_at: null,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
  }

  // Also notify HR manager about leave / applications
  if (hrManager) {
    const hrNote = {
      user_id: hrManager.id,
      type: 'leave.pending',
      title: 'Pending leave for your review',
      body: 'Demo notification for HR Manager role testing.',
      link: '/admin/leave',
    };
    const exists = await knex('notifications')
      .where({ user_id: hrManager.id, title: hrNote.title })
      .whereNull('read_at')
      .first();
    if (!exists) {
      await knex('notifications').insert({
        ...hrNote,
        meta: JSON.stringify({ demo: true }),
        read_at: null,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });
    }
  }

  const summary = {
    employees: Number((await knex('employees').where({ employment_status: 'active' }).count({ c: '*' }).first())?.c || 0),
    leavePending: Number((await knex('leave_requests').where({ status: 'pending' }).count({ c: '*' }).first())?.c || 0),
    insightDrafts: Number(
      (await knex('insights').where({ published: false }).whereNull('deleted_at').count({ c: '*' }).first())?.c || 0
    ),
    applicationsNew: Number((await knex('job_applications').where({ status: 'submitted' }).count({ c: '*' }).first())?.c || 0),
    ticketsOpen: Number(
      (await knex('tickets').whereIn('status', ['open', 'pending', 'in_progress']).count({ c: '*' }).first())?.c || 0
    ),
    enquiriesNew: Number(
      (await knex('enquiries').where({ status: 'new', is_spam: false }).count({ c: '*' }).first())?.c || 0
    ),
    unreadForAdmin: Number(
      (await knex('notifications').where({ user_id: admin.id }).whereNull('read_at').count({ c: '*' }).first())?.c || 0
    ),
  };

  console.log('Demo dashboard seed complete:');
  console.log(JSON.stringify(summary, null, 2));
  await knex.destroy();
}

main().catch(async (err) => {
  console.error(err);
  await knex.destroy();
  process.exit(1);
});
