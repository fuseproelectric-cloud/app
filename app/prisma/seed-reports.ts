import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";

const db = new PrismaClient();

const INSPECTOR_ID = "cmmyczqra000jkohy46149jvq";

const JOBS = [
  { clientName: "Michael Torres",    clientEmail: "m.torres@gmail.com",    clientPhone: "(312) 555-0101", address: "1842 N Damen Ave",      city: "Chicago",     state: "IL", zipCode: "60647" },
  { clientName: "Sandra Kowalski",   clientEmail: "sandra.k@outlook.com",  clientPhone: "(773) 555-0234", address: "4520 W Fullerton Ave",  city: "Chicago",     state: "IL", zipCode: "60639" },
  { clientName: "Robert Chen",       clientEmail: "rchen@yahoo.com",       clientPhone: "(847) 555-0312", address: "735 Maple Street",      city: "Evanston",    state: "IL", zipCode: "60201" },
  { clientName: "Patricia Williams", clientEmail: "pat.w@gmail.com",       clientPhone: "(312) 555-0455", address: "2210 S Michigan Ave",   city: "Chicago",     state: "IL", zipCode: "60616" },
  { clientName: "David Nakamura",    clientEmail: "d.nakamura@gmail.com",  clientPhone: "(630) 555-0578", address: "88 Oak Park Boulevard", city: "Oak Park",    state: "IL", zipCode: "60302" },
];

const ZONE_TEMPLATES = [
  {
    roomLabel: "Kitchen",
    items: [
      { title: "GFCI at countertop receptacles within 6ft of sink", necReference: "NEC 210.8(A)(6)" },
      { title: "Dedicated 20A circuit for countertop receptacles", necReference: "NEC 210.11(C)(1)" },
      { title: "Dedicated circuit for dishwasher", necReference: "NEC 210.11(C)(1)" },
      { title: "AFCI protection on kitchen circuits", necReference: "NEC 210.12(A)" },
      { title: "All receptacles grounded and properly polarized", necReference: "NEC 406.4(C)" },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6" },
    ],
  },
  {
    roomLabel: "Main Panel",
    items: [
      { title: "36\" x 30\" clear working space in front of panel", necReference: "NEC 110.26" },
      { title: "Panel securely mounted, cover in place", necReference: "NEC 408.7" },
      { title: "Circuit directory legible and up to date", necReference: "NEC 408.4" },
      { title: "No signs of overheating, melting, corrosion", necReference: "NEC 110.12" },
      { title: "No double-tapped breakers", necReference: "NEC 110.3(B)" },
      { title: "Wire gauge matches breaker rating", necReference: "NEC 240.4" },
      { title: "Grounding electrode conductor connected", necReference: "NEC 250.24" },
    ],
  },
  {
    roomLabel: "Service Entrance",
    items: [
      { title: "Service mast plumb, no corrosion or damage", necReference: "NEC 230.28" },
      { title: "Weather head sealed and positioned correctly", necReference: "NEC 230.54" },
      { title: "Main disconnect accessible and labeled", necReference: "NEC 230.70" },
      { title: "Meter base sealed, no damage or tampering", necReference: "NEC 230" },
    ],
  },
  {
    roomLabel: "Smoke & CO Detectors",
    items: [
      { title: "Smoke detector in every bedroom", necReference: "Chicago Bldg Code" },
      { title: "Smoke detectors interconnected", necReference: "Chicago Bldg Code" },
      { title: "CO detectors within 15ft of sleeping areas", necReference: "IL CO Detector Act" },
      { title: "Detectors hardwired with battery backup", necReference: "Chicago Bldg Code" },
    ],
  },
  {
    roomLabel: "Conduit & Raceway",
    items: [
      { title: "EMT or rigid metal conduit used throughout", necReference: "Chicago Code" },
      { title: "Conduit secured within 3ft of every box/fitting", necReference: "Chicago Code" },
      { title: "All connections use approved fittings", necReference: "Chicago Code" },
      { title: "No more than 360° total bends between pull points", necReference: "NEC 358.26" },
      { title: "All junction/pull boxes accessible", necReference: "NEC 314.29" },
    ],
  },
];

// Weighted random status - mostly pass, some fail/repair
function randomStatus(failChance = 0.15, repairChance = 0.12): string {
  const r = Math.random();
  if (r < failChance) return "FAIL";
  if (r < failChance + repairChance) return "REPAIR";
  return "PASS";
}

const FAIL_COMMENTS = [
  "Requires immediate correction before certificate of occupancy",
  "Arc fault detected — breaker needs replacement",
  "Missing ground connection, potential shock hazard",
  "Double-tapped breaker found — fire risk",
  "GFCI not functioning properly, tripped without resetting",
];
const REPAIR_COMMENTS = [
  "Minor correction needed, schedule follow-up",
  "Loose connection — re-torque to spec",
  "Cover plate cracked, replace before inspection close",
  "Label illegible, update circuit directory",
  "Conduit strap missing, add within 30 days",
];

async function main() {
  for (let i = 0; i < JOBS.length; i++) {
    const job = JOBS[i];

    // Create work order
    const wo = await db.workOrder.create({
      data: {
        ...job,
        status: "SENT_TO_CLIENT",
        inspectorId: INSPECTOR_ID,
        notes: "Annual electrical inspection",
        scheduledDate: new Date(Date.now() - (i + 1) * 3 * 24 * 60 * 60 * 1000),
      },
    });

    // Create inspection
    const inspection = await db.inspection.create({
      data: {
        workOrderId: wo.id,
        inspectorId: INSPECTOR_ID,
        clientToken: nanoid(32),
        sentToClientAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      },
    });

    let passCount = 0, failCount = 0, repairCount = 0, naCount = 0;

    // Create zones and items
    for (let zi = 0; zi < ZONE_TEMPLATES.length; zi++) {
      const tmpl = ZONE_TEMPLATES[zi];
      const zone = await db.zone.create({
        data: {
          inspectionId: inspection.id,
          roomType: tmpl.roomLabel.toLowerCase().replace(/[^a-z]/g, "_"),
          roomLabel: tmpl.roomLabel,
          floorLevel: "Main",
          sortOrder: zi,
        },
      });

      for (let ii = 0; ii < tmpl.items.length; ii++) {
        const item = tmpl.items[ii];
        const status = randomStatus(0.15, 0.12);
        const comment =
          status === "FAIL" ? FAIL_COMMENTS[Math.floor(Math.random() * FAIL_COMMENTS.length)] :
          status === "REPAIR" ? REPAIR_COMMENTS[Math.floor(Math.random() * REPAIR_COMMENTS.length)] :
          undefined;
        const priority = status === "FAIL" ? ["HIGH", "CRITICAL", "MEDIUM"][Math.floor(Math.random() * 3)] : null;

        if (status === "PASS") passCount++;
        if (status === "FAIL") failCount++;
        if (status === "REPAIR") repairCount++;

        await db.checkItem.create({
          data: {
            zoneId: zone.id,
            title: item.title,
            necReference: item.necReference,
            status,
            comment,
            priority,
            sortOrder: ii,
            checkedAt: new Date(),
          },
        });
      }
    }

    const total = passCount + failCount + repairCount + naCount;
    const score = total > 0 ? Math.round((passCount / total) * 100) : 0;

    await db.inspection.update({
      where: { id: inspection.id },
      data: { passCount, failCount, repairCount, naCount, scorePercent: score },
    });

    await db.workOrder.update({ where: { id: wo.id }, data: { status: "SENT_TO_CLIENT" } });

    console.log(`✓ ${job.clientName} — ${job.address} | token: ${inspection.clientToken} | score: ${score}% | pass:${passCount} fail:${failCount} repair:${repairCount}`);
  }
}

main().catch(console.error).finally(() => db.$disconnect());
