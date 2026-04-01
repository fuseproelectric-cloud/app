import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import * as Minio from "minio";
import * as fs from "fs";

const db = new PrismaClient();
const INSPECTOR_ID = "cmmyczqra000jkohy46149jvq";
const BUCKET = "field-service";

const minio = new Minio.Client({
  endPoint: "localhost", port: 9000, useSSL: false,
  accessKey: "rd8pQPeHuX0z", secretKey: "phg1CkwIwMuTKBYXbcESFZxk",
});

async function uploadPhoto(localPath: string): Promise<string> {
  const buf = fs.readFileSync(localPath);
  const key = `photos/${nanoid()}.png`;
  await minio.putObject(BUCKET, key, buf, buf.length, { "Content-Type": "image/png" });
  return `https://easyhs.us/minio/${BUCKET}/${key}`;
}

const ZONES = [
  {
    roomLabel: "Master Bedroom",
    items: [
      { title: "All receptacles grounded and properly polarized", necReference: "NEC 406.4(C)", status: "FAIL", priority: "HIGH", comment: "Ungrounded 2-prong outlets found throughout room — no ground wire present.", photos: ["bedroom_outlet_fail_1.png", "bedroom_outlet_fail_2.png"] },
      { title: "AFCI protection on bedroom circuits", necReference: "NEC 210.12(A)", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "No signs of overheating at receptacles", necReference: "NEC 110.14(A)", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Basement",
    items: [
      { title: "All wiring in metal conduit (EMT/rigid)", necReference: "Chicago Code", status: "FAIL", priority: "CRITICAL", comment: "Exposed Romex wiring found in unfinished section — must be replaced with EMT conduit per Chicago code.", photos: ["basement_wiring_fail.png"] },
      { title: "Conduit secured within 3ft of every box/fitting", necReference: "Chicago Code", status: "REPAIR", priority: "MEDIUM", comment: "Several conduit runs missing straps. Add straps within 30 days.", photos: ["basement_conduit_repair.png"] },
      { title: "All junction/pull boxes accessible", necReference: "NEC 314.29", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "No open splices outside boxes", necReference: "NEC 300.15", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Garage",
    items: [
      { title: "GFCI protection in garage", necReference: "NEC 210.8(A)(2)", status: "FAIL", priority: "HIGH", comment: "Standard outlet installed without GFCI protection. Replace with GFCI receptacle or install GFCI breaker.", photos: ["garage_gfci_fail.png"] },
      { title: "Sub-panel neutral and ground separated", necReference: "NEC 250.24(A)(5)", status: "REPAIR", priority: "MEDIUM", comment: "Neutral bonded to ground in sub-panel — must be separated.", photos: ["garage_panel_repair.png"] },
      { title: "Disconnect within line of sight of equipment", necReference: "NEC 440.14", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Bathroom",
    items: [
      { title: "GFCI at all bathroom receptacles", necReference: "NEC 210.8(A)(1)", status: "FAIL", priority: "HIGH", comment: "GFCI receptacle failed reset test — not providing protection. Replace immediately.", photos: ["bathroom_gfci_fail.png"] },
      { title: "Exhaust fan properly wired", necReference: "NEC 210.11", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Attic",
    items: [
      { title: "All junction boxes accessible and covered", necReference: "NEC 314.29", status: "REPAIR", priority: "LOW", comment: "Junction box behind insulation — must remain accessible.", photos: ["attic_junction_repair.png"] },
      { title: "No signs of rodent damage to wiring", necReference: "NEC 110.12", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "No open wiring or exposed conductors", necReference: "NEC 300.15", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Smoke & CO Detectors",
    items: [
      { title: "Smoke detector in every bedroom", necReference: "Chicago Bldg Code", status: "FAIL", priority: "CRITICAL", comment: "Missing smoke detector in 2nd bedroom. Install immediately.", photos: ["smoke_detector_fail.png"] },
      { title: "CO detectors within 15ft of sleeping areas", necReference: "IL CO Detector Act", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Smoke detectors interconnected", necReference: "Chicago Bldg Code", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Detectors hardwired with battery backup", necReference: "Chicago Bldg Code", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Sub-Panel",
    items: [
      { title: "Neutral and ground separated in sub-panel", necReference: "NEC 250.24(A)(5)", status: "FAIL", priority: "HIGH", comment: "Neutral and ground bonded at sub-panel. This is a code violation — must be corrected.", photos: ["subpanel_neutral_fail.png"] },
      { title: "Grounding electrode conductor connected", necReference: "NEC 250.24", status: "REPAIR", priority: "MEDIUM", comment: "GEC connection loose — re-torque to spec.", photos: ["subpanel_grounding_repair.png"] },
      { title: "Panel securely mounted, cover in place", necReference: "NEC 408.7", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Circuit directory legible and up to date", necReference: "NEC 408.4", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
  {
    roomLabel: "Exterior",
    items: [
      { title: "GFCI protection on all outdoor receptacles", necReference: "NEC 210.8(A)(3)", status: "FAIL", priority: "HIGH", comment: "Front porch outlet has no GFCI protection. Replace with weatherproof GFCI.", photos: ["exterior_gfci_fail.png"] },
      { title: "Weatherproof covers on outdoor outlets", necReference: "NEC 406.9(B)", status: "PASS", priority: null, comment: null, photos: [] },
      { title: "Service entrance in good condition", necReference: "NEC 230.28", status: "PASS", priority: null, comment: null, photos: [] },
    ],
  },
];

async function main() {
  const wo = await db.workOrder.create({
    data: {
      clientName: "Angela Reyes", clientEmail: "a.reyes@gmail.com",
      clientPhone: "(773) 555-0892", address: "5647 W Irving Park Rd",
      city: "Chicago", state: "IL", zipCode: "60634",
      status: "SENT_TO_CLIENT", inspectorId: INSPECTOR_ID,
      scheduledDate: new Date(Date.now() - 86400000),
    },
  });

  const inspection = await db.inspection.create({
    data: { workOrderId: wo.id, inspectorId: INSPECTOR_ID, clientToken: nanoid(32), completedAt: new Date(), sentToClientAt: new Date() },
  });

  let pass = 0, fail = 0, repair = 0;

  for (let zi = 0; zi < ZONES.length; zi++) {
    const zt = ZONES[zi];
    const zone = await db.zone.create({
      data: { inspectionId: inspection.id, roomType: zt.roomLabel.toLowerCase().replace(/[^a-z]/g, "_"), roomLabel: zt.roomLabel, floorLevel: "Main", sortOrder: zi },
    });

    for (let ii = 0; ii < zt.items.length; ii++) {
      const it = zt.items[ii];
      if (it.status === "PASS") pass++;
      if (it.status === "FAIL") fail++;
      if (it.status === "REPAIR") repair++;

      const ci = await db.checkItem.create({
        data: { zoneId: zone.id, title: it.title, necReference: it.necReference, status: it.status as any, priority: it.priority, comment: it.comment, sortOrder: ii, checkedAt: new Date() },
      });

      for (const fname of it.photos) {
        process.stdout.write(`  📸 ${fname}...`);
        const url = await uploadPhoto(`/tmp/photos2/${fname}`);
        await db.photo.create({ data: { checkItemId: ci.id, fileUrl: url } });
        process.stdout.write(" ✓\n");
      }
    }
  }

  const total = pass + fail + repair;
  const score = Math.round((pass / total) * 100);
  await db.inspection.update({ where: { id: inspection.id }, data: { passCount: pass, failCount: fail, repairCount: repair, scorePercent: score } });

  console.log(`\n✓ Angela Reyes — 5647 W Irving Park Rd`);
  console.log(`  Score: ${score}% | pass:${pass} fail:${fail} repair:${repair}`);
  console.log(`  https://easyhs.us/report/${inspection.clientToken}`);
}

main().catch(console.error).finally(() => db.$disconnect());
