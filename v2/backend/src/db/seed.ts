import bcrypt from "bcryptjs";
import { query } from "./pool.js";

type SeedOrg = {
  name: string;
  email: string;
  description: string;
  contact_person: string;
  status: "approved" | "pending" | "rejected";
};

const sampleOrganizations: SeedOrg[] = [
  {
    name: "BSIT Department",
    email: "bsit@cec.edu.ph",
    description: "Bachelor of Science in Information Technology Department",
    contact_person: "Dr. Maria Santos",
    status: "approved",
  },
  {
    name: "Student Council",
    email: "council@cec.edu.ph",
    description: "Official Student Council of Cebu Eastern College",
    contact_person: "Juan Dela Cruz",
    status: "approved",
  },
  {
    name: "Sports Club",
    email: "sports@cec.edu.ph",
    description: "Varsity and intramural sports organization",
    contact_person: "Coach Reyes",
    status: "approved",
  }
];

const samplePosts = [
  {
    title: "Welcome to the New School Year!",
    content: "We are excited to welcome all BSIT students to the new academic year. Let's make it a great one!",
    description: "Welcome announcement for the new academic year.",
    category: "announcement",
    status: "published",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
  },
  {
    title: "Tech Seminar 2026 Registration Open",
    content: "Registration for the annual Tech Seminar is now open. Topics include Web3, AI, and Cybersecurity.",
    description: "Registration details for Tech Seminar 2026.",
    category: "event",
    status: "published",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800",
  },
  {
    title: "Student Assembly Meeting",
    content: "All students are required to attend the general assembly this Friday at the Main Auditorium.",
    description: "General assembly announcement.",
    category: "announcement",
    status: "published",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  },
  {
    title: "Election of Officers Results",
    content: "Congratulations to the newly elected Student Council officers for the academic year 2026-2027.",
    description: "Results of the recent student council elections.",
    category: "news",
    status: "published",
    image: "https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=800",
  },
  {
    title: "Intramurals 2026 Schedule",
    content: "The schedule for Intramurals 2026 has been finalized. Let the games begin!",
    description: "Schedule of games for Intramurals.",
    category: "event",
    status: "published",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
  },
  {
    title: "Basketball Tryouts",
    content: "Tryouts for the men's and women's basketball teams will be held next week.",
    description: "Details for basketball varsity tryouts.",
    category: "announcement",
    status: "published",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800",
  }
];

async function clear() {
  await query("DELETE FROM events");
  await query("DELETE FROM posts");
  await query("DELETE FROM users");
  await query("DELETE FROM organizations");
}

export default async function seed() {
  await clear();

  const orgIds: string[] = [];
  for (const org of sampleOrganizations) {
    const result = await query<{ id: string }>(
      `INSERT INTO organizations (name, email, description, contact_person, status)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id`,
      [org.name, org.email, org.description, org.contact_person, org.status]
    );
    orgIds.push(result.rows[0]!.id);
  }

  // Admin login (must match login form: email + password, not display name)
  const adminHash = await bcrypt.hash("Administrator888!", 12);
  const orgHash = await bcrypt.hash("org123", 12);

  const admin = await query<{ id: string }>(
    `INSERT INTO users (email, password_hash, name, role, organization_id, username, avatar_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    ["admin@capstone.com", adminHash, "Admin", "admin", null, null, null]
  );
  const adminId = admin.rows[0]!.id;

  await query(
    `INSERT INTO users (email, password_hash, name, role, organization_id, username, avatar_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (email) DO NOTHING`,
    ["admin@capstone.local", adminHash, "Admin", "admin", null, null, null]
  );

  const orgUsers: string[] = [];
  for (let i = 0; i < orgIds.length; i++) {
    const emailPrefix = sampleOrganizations[i].email.split('@')[0];
    const orgUsername = `${emailPrefix}admin`.toLowerCase().replace(/[^a-z0-9_]/g, "");
    const orgUser = await query<{ id: string }>(
      `INSERT INTO users (email, password_hash, name, role, organization_id, username, avatar_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id`,
      [
        `${emailPrefix}@gmail.com`,
        orgHash,
        `${sampleOrganizations[i].name} Admin`,
        "organization",
        orgIds[i],
        orgUsername || `org${i}`,
        null,
      ]
    );
    orgUsers.push(orgUser.rows[0]!.id);
  }

  // Insert posts (2 per organization)
  for (let i = 0; i < orgIds.length; i++) {
    const orgId = orgIds[i];
    const authorId = orgUsers[i];
    
    // Post 1
    const p1 = samplePosts[i * 2];
    await query(
      `INSERT INTO posts (title, content, author_id, organization_id, status, category, featured, description, image, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, CURRENT_TIMESTAMP - interval '2 days' + make_interval(hours => $10))`,
      [p1.title, p1.content, authorId, orgId, p1.status, p1.category, true, p1.description, p1.image, i * 2]
    );
    
    // Post 2
    const p2 = samplePosts[i * 2 + 1];
    await query(
      `INSERT INTO posts (title, content, author_id, organization_id, status, category, featured, description, image, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, CURRENT_TIMESTAMP - interval '1 day' + make_interval(hours => $10))`,
      [p2.title, p2.content, authorId, orgId, p2.status, p2.category, false, p2.description, p2.image, i * 2 + 1]
    );
  }

  await query(
    `INSERT INTO events (title, description, date, time, location, location_type, category, created_by, organization_id, is_public, status, color, attendees)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      "Annual Science Fair 2025",
      "Join us for our biggest science fair event featuring innovative projects.",
      "2025-02-15",
      "09:00",
      "Main Auditorium",
      "auditorium",
      "event",
      adminId,
      orgIds[0] ?? null,
      true,
      "approved",
      "#3B82F6",
      150,
    ]
  );

  // eslint-disable-next-line no-console
  console.log("Seed completed", { organizations: orgIds.length, users: orgUsers.length + 1, posts: samplePosts.length, events: 1 });
  // eslint-disable-next-line no-console
  console.log(
    "Admin login: admin@capstone.com or admin@capstone.local / Administrator888!"
  );
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed", err);
  process.exit(1);
});
