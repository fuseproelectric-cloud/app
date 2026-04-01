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

async function ensureBucket() {
  const exists = await minio.bucketExists(BUCKET);
  if (!exists) {
    await minio.makeBucket(BUCKET, "us-east-1");
    const policy = JSON.stringify({
      Version: "2012-10-17",
      Statement: [{ Effect: "Allow", Principal: { AWS: ["*"] }, Action: ["s3:GetObject"], Resource: [`arn:aws:s3:::${BUCKET}/*`] }],
    });
    await minio.setBucketPolicy(BUCKET, policy);
  }
}

async function uploadPhoto(localPath: string): Promise<string> {
  const buf = fs.readFileSync(localPath);
  const key = `photos/${nanoid()}.png`;
  await minio.putObject(BUCKET, key, buf, buf.length, { "Content-Type": "image/png" });
  return `http://localhost:9000/${BUCKET}/${key}`;
}

const ZONES = [
  {
    roomLabel: "Main Panel",
    items: [
      { title: "No double-tapped breakers", necReference: "NEC 110.3(B)", status: "FAIL", priority: "CRITICAL", comment: "Double-tap on 20A breaker circuit 14. Immediate correction required.", photoFiles: ["panel_double_tap_1.png", "panel_double_tap_2.png"] },
      { title: "Circuit directory legible and up to date", necReference: "NEC 408.4", status: "REPAIR", priority: "MEDIUM", comment: "Labels faded and partially missing. Update before final inspection.", photoFiles: ["circuit_directory.png"] },
      { title: "No signs of overheating, melting, corrosion", necReference: "NEC 110.12", status: "FAIL", priority: "HIGH", comment: "Burn marks visible on neutral bar. Panel may need replacement.", photoFiles: ["overheating_1.png", "overheating_2.png"] },
      { title: "36\" x 30\" clear working space in front of panel", necReference: "NEC 110.26", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Wire gauge matches breaker rating", necReference: "NEC 240.4", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Grounding electrode conductor connected", necReference: "NEC 250.24", status: "PASS", priority: null, comment: null, photoFiles: [] },
    ],
  },
  {
    roomLabel: "Kitchen",
    items: [
      { title: "GFCI at countertop receptacles within 6ft of sink", necReference: "NEC 210.8(A)(6)", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Dedicated 20A circuit for countertop receptacles", necReference: "NEC 210.11(C)(1)", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "AFCI protection on kitchen circuits", necReference: "NEC 210.12(A)", status: "REPAIR", priority: "LOW", comment: "AFCI breaker installed but not rated for this circuit load.", photoFiles: ["afci_breaker.png"] },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "All receptacles grounded and properly polarized", necReference: "NEC 406.4(C)", status: "PASS", priority: null, comment: null, photoFiles: [] },
    ],
  },
  {
    roomLabel: "Service Entrance",
    items: [
      { title: "Service mast plumb, no corrosion or damage", necReference: "NEC 230.28", status: "FAIL", priority: "HIGH", comment: "Corrosion on service mast near weather head. Needs replacement.", photoFiles: ["service_mast_1.png", "service_mast_2.png"] },
      { title: "Weather head sealed and positioned correctly", necReference: "NEC 230.54", status: "REPAIR", priority: "MEDIUM", comment: "Sealant cracked — water intrusion risk.", photoFiles: ["weather_head.png"] },
      { title: "Main disconnect accessible and labeled", necReference: "NEC 230.70", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Meter base sealed, no damage or tampering", necReference: "NEC 230", status: "PASS", priority: null, comment: null, photoFiles: [] },
    ],
  },
  {
    roomLabel: "Smoke & CO Detectors",
    items: [
      { title: "Smoke detector in every bedroom", necReference: "Chicago Bldg Code", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Smoke detectors interconnected", necReference: "Chicago Bldg Code", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "CO detectors within 15ft of sleeping areas", necReference: "IL CO Detector Act", status: "PASS", priority: null, comment: null, photoFiles: [] },
      { title: "Detectors hardwired with battery backup", necReference: "Chicago Bldg Code", status: "FAIL", priority: "HIGH", comment: "2nd floor detector running on battery only — no hardwire connection found.", photoFiles: ["co_detector.png"] },
    ],
  },
];

async function main() {
  await ensureBucket();

  const wo = await db.workOrder.create({
    data: {
      clientName: "James Harrison", clientEmail: "j.harrison@gmail.com",
      clientPhone: "(312) 555-0701", address: "3318 N Clark Street",
      city: "Chicago", state: "IL", zipCode: "60657",
      status: "SENT_TO_CLIENT", inspectorId: INSPECTOR_ID,
      scheduledDate: new Date(Date.now() - 2 * 86400000),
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
        data: { zoneId: zone.id, title: it.title, necReference: it.necReference, status: it.status, priority: it.priority, comment: it.comment, sortOrder: ii, checkedAt: new Date() },
      });

      for (const fname of it.photoFiles) {
        process.stdout.write(`  📸 ${fname}...`);
        const url = await uploadPhoto(`/tmp/photos/${fname}`);
        await db.photo.create({ data: { checkItemId: ci.id, fileUrl: url } });
        process.stdout.write(" ✓\n");
      }
    }
  }

  const total = pass + fail + repair;
  const score = Math.round((pass / total) * 100);
  await db.inspection.update({ where: { id: inspection.id }, data: { passCount: pass, failCount: fail, repairCount: repair, scorePercent: score } });

  console.log(`\n✓ James Harrison — 3318 N Clark Street`);
  console.log(`  Score: ${score}% | pass:${pass} fail:${fail} repair:${repair}`);
  console.log(`  https://easyhs.us/report/${inspection.clientToken}`);
}

main().catch(console.error).finally(() => db.$disconnect());
