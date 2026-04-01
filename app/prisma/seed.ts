import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const ROOM_TEMPLATES = [
  {
    roomType: "kitchen",
    displayName: "Kitchen",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI at countertop receptacles within 6ft of sink", necReference: "NEC 210.8(A)(6)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "Dedicated 20A circuit for countertop receptacles", necReference: "NEC 210.11(C)(1)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 2 },
      { title: "Dedicated circuit for dishwasher", necReference: "NEC 210.11(C)(1)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 3 },
      { title: "Dedicated circuit for refrigerator", necReference: "NEC 210.52(B)(1)", sinceCode: "2020", sectionName: "Circuits", sortOrder: 4 },
      { title: "Range/oven connection properly sized", necReference: "NEC 210.19(A)(3)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 5 },
      { title: "AFCI protection on kitchen circuits", necReference: "NEC 210.12(A)", sinceCode: "2014", sectionName: "AFCI Protection", sortOrder: 6 },
      { title: "All wiring in metal conduit (EMT/rigid)", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 7 },
      { title: "All receptacles grounded and properly polarized", necReference: "NEC 406.4(C)", sinceCode: "2008", sectionName: "General Condition", sortOrder: 8 },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 9 },
      { title: "No signs of overheating at receptacles or switches", necReference: "NEC 110.14(A)", sinceCode: "2008", sectionName: "General Condition", sortOrder: 10 },
    ],
  },
  {
    roomType: "bathroom",
    displayName: "Bathroom",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI on all bathroom receptacles", necReference: "NEC 210.8(A)(1)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "Dedicated 20A circuit for bathroom", necReference: "NEC 210.11(C)(3)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 2 },
      { title: "Exhaust fan wired and functional", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 3 },
      { title: "Light fixture rated for damp/wet location", necReference: "NEC 410.10(D)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 4 },
      { title: "Switch at entry point", necReference: "NEC 404.2(C)", sinceCode: "2008", sectionName: "General Condition", sortOrder: 5 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 6 },
      { title: "No receptacles inside shower/tub zone", necReference: "NEC 406.9", sinceCode: "2008", sectionName: "General Condition", sortOrder: 7 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 8 },
    ],
  },
  {
    roomType: "bedroom",
    displayName: "Bedroom",
    chicagoOnly: false,
    checkItems: [
      { title: "AFCI protection on bedroom circuits", necReference: "NEC 210.12(A)", sinceCode: "2002", sectionName: "AFCI Protection", sortOrder: 1 },
      { title: "Minimum two receptacle outlets", necReference: "NEC 210.52(A)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 2 },
      { title: "Smoke detector hardwired with battery backup", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Safety", sortOrder: 3 },
      { title: "Ceiling light or switched outlet present", necReference: "NEC 210.70(A)(1)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 4 },
      { title: "Tamper-resistant receptacles", necReference: "NEC 406.12", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 5 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 6 },
      { title: "Cover plates in place on all devices", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 7 },
    ],
  },
  {
    roomType: "living_room",
    displayName: "Living Room",
    chicagoOnly: false,
    checkItems: [
      { title: "AFCI protection on all circuits", necReference: "NEC 210.12(A)", sinceCode: "2014", sectionName: "AFCI Protection", sortOrder: 1 },
      { title: "Receptacle spacing per NEC (max 12ft apart)", necReference: "NEC 210.52(A)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 2 },
      { title: "Ceiling light or switched outlet", necReference: "NEC 210.70(A)(1)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 3 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 4 },
      { title: "Tamper-resistant receptacles", necReference: "NEC 406.12", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 5 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 6 },
    ],
  },
  {
    roomType: "dining_room",
    displayName: "Dining Room",
    chicagoOnly: false,
    checkItems: [
      { title: "AFCI protection on all circuits", necReference: "NEC 210.12(A)", sinceCode: "2014", sectionName: "AFCI Protection", sortOrder: 1 },
      { title: "Receptacle spacing per NEC (max 12ft apart)", necReference: "NEC 210.52(A)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 2 },
      { title: "Ceiling light or switched outlet", necReference: "NEC 210.70(A)(1)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 3 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 4 },
      { title: "Tamper-resistant receptacles", necReference: "NEC 406.12", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 5 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 6 },
    ],
  },
  {
    roomType: "hallway",
    displayName: "Hallway",
    chicagoOnly: false,
    checkItems: [
      { title: "Smoke detector present", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Safety", sortOrder: 1 },
      { title: "Light with switch at each end (3-way if applicable)", necReference: "NEC 210.70(A)(2)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 2 },
      { title: "Receptacle per NEC spacing (if hallway > 10ft)", necReference: "NEC 210.52(H)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 3 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 4 },
    ],
  },
  {
    roomType: "basement_unfinished",
    displayName: "Unfinished Basement",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI on all receptacles", necReference: "NEC 210.8(A)(5)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "Lighting with switch at entry", necReference: "NEC 210.70(A)(3)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 2 },
      { title: "Exposed conduit properly supported and secured", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Conduit", sortOrder: 3 },
      { title: "No open junction boxes", necReference: "NEC 314.29", sinceCode: "2008", sectionName: "General Condition", sortOrder: 4 },
      { title: "Sump pump on dedicated circuit (if present)", necReference: "NEC 210.8(A)(5)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 5 },
      { title: "All wiring in metal conduit — no Romex", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 6 },
      { title: "No signs of moisture damage to electrical", necReference: "NEC 110.12", sinceCode: "2008", sectionName: "General Condition", sortOrder: 7 },
      { title: "AFCI protection where required", necReference: "NEC 210.12(A)", sinceCode: "2014", sectionName: "AFCI Protection", sortOrder: 8 },
    ],
  },
  {
    roomType: "garage",
    displayName: "Garage",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI on all receptacles", necReference: "NEC 210.8(A)(2)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "At least one receptacle outlet", necReference: "NEC 210.52(G)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 2 },
      { title: "Ceiling light with switch at entry", necReference: "NEC 210.70(A)(2)", sinceCode: "2008", sectionName: "Lighting", sortOrder: 3 },
      { title: "Door opener circuit (if present)", necReference: "NEC 210.52(G)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 4 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 5 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 6 },
    ],
  },
  {
    roomType: "exterior",
    displayName: "Exterior",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI on all outdoor receptacles", necReference: "NEC 210.8(A)(3)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "Weatherproof in-use covers on receptacles", necReference: "NEC 406.9(B)(1)", sinceCode: "2008", sectionName: "Weatherproofing", sortOrder: 2 },
      { title: "Exterior conduit rated for outdoor use (rigid/IMC)", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Conduit", sortOrder: 3 },
      { title: "Exterior fixtures weatherproof rated", necReference: "NEC 410.10(A)", sinceCode: "2008", sectionName: "Weatherproofing", sortOrder: 4 },
      { title: "Underground conduit at proper depth", necReference: "NEC 300.5", sinceCode: "2008", sectionName: "Conduit", sortOrder: 5 },
      { title: "Exterior boxes weatherproof rated", necReference: "NEC 314.15", sinceCode: "2008", sectionName: "Weatherproofing", sortOrder: 6 },
    ],
  },
  {
    roomType: "service_entrance",
    displayName: "Service Entrance",
    chicagoOnly: false,
    checkItems: [
      { title: "Service mast plumb, no corrosion or damage", necReference: "NEC 230.28", sinceCode: "2008", sectionName: "Condition", sortOrder: 1 },
      { title: "Weather head sealed and positioned correctly", necReference: "NEC 230.54", sinceCode: "2008", sectionName: "Condition", sortOrder: 2 },
      { title: "Service conductor properly sized for load", necReference: "NEC 230.42", sinceCode: "2008", sectionName: "Sizing", sortOrder: 3 },
      { title: "Meter base sealed, no damage or tampering", necReference: "NEC 230", sinceCode: "2008", sectionName: "Condition", sortOrder: 4 },
      { title: "Main disconnect accessible and labeled", necReference: "NEC 230.70", sinceCode: "2008", sectionName: "Access", sortOrder: 5 },
    ],
  },
  {
    roomType: "main_panel",
    displayName: "Main Panel",
    chicagoOnly: false,
    checkItems: [
      { title: "36\" x 30\" clear working space in front of panel", necReference: "NEC 110.26", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 1 },
      { title: "Panel securely mounted, cover in place", necReference: "NEC 408.7", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 2 },
      { title: "All knockouts sealed", necReference: "NEC 408.7", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 3 },
      { title: "Circuit directory legible and up to date", necReference: "NEC 408.4", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 4 },
      { title: "No signs of overheating, melting, corrosion", necReference: "NEC 110.12", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 5 },
      { title: "Panel brand and breaker brand match", necReference: "NEC 110.3(B)", sinceCode: "2008", sectionName: "Access & Condition", sortOrder: 6 },
      { title: "No double-tapped breakers", necReference: "NEC 110.3(B)", sinceCode: "2008", sectionName: "Breakers & Connections", sortOrder: 7 },
      { title: "Wire gauge matches breaker rating", necReference: "NEC 240.4", sinceCode: "2008", sectionName: "Breakers & Connections", sortOrder: 8 },
      { title: "All connections torqued to specification", necReference: "NEC 110.14(D)", sinceCode: "2017", sectionName: "Breakers & Connections", sortOrder: 9 },
      { title: "Breakers seat properly, no trip issues", necReference: "NEC 240.6", sinceCode: "2008", sectionName: "Breakers & Connections", sortOrder: 10 },
      { title: "Grounding electrode conductor connected", necReference: "NEC 250.24", sinceCode: "2008", sectionName: "Grounding & Bonding", sortOrder: 11 },
      { title: "Water pipe bonding in place", necReference: "NEC 250.104", sinceCode: "2008", sectionName: "Grounding & Bonding", sortOrder: 12 },
      { title: "Gas pipe bonding where required", necReference: "NEC 250.104(B)", sinceCode: "2008", sectionName: "Grounding & Bonding", sortOrder: 13 },
      { title: "Neutral and ground separated in sub-panels", necReference: "NEC 250.24(A)(5)", sinceCode: "2008", sectionName: "Grounding & Bonding", sortOrder: 14 },
      { title: "Bonding jumper around water meter", necReference: "NEC 250.68(B)", sinceCode: "2008", sectionName: "Grounding & Bonding", sortOrder: 15 },
    ],
  },
  {
    roomType: "sub_panel",
    displayName: "Sub-Panel",
    chicagoOnly: false,
    checkItems: [
      { title: "Separate neutral and ground bus bars", necReference: "NEC 250.24(A)(5)", sinceCode: "2008", sectionName: "General", sortOrder: 1 },
      { title: "Feeder wire properly sized", necReference: "NEC 215.2", sinceCode: "2008", sectionName: "General", sortOrder: 2 },
      { title: "Circuit directory current and legible", necReference: "NEC 408.4", sinceCode: "2008", sectionName: "General", sortOrder: 3 },
      { title: "Working clearance maintained", necReference: "NEC 110.26", sinceCode: "2008", sectionName: "General", sortOrder: 4 },
      { title: "Conduit enters panel through proper connectors", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 5 },
      { title: "No Romex or MC cable", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 6 },
    ],
  },
  {
    roomType: "conduit",
    displayName: "Conduit & Raceway",
    chicagoOnly: true,
    checkItems: [
      { title: "EMT or rigid metal conduit used throughout", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Type & Material", sortOrder: 1 },
      { title: "Conduit size adequate for conductor fill", necReference: "NEC Ch. 9", sinceCode: "2008", sectionName: "Type & Material", sortOrder: 2 },
      { title: "Conduit type appropriate for location", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Type & Material", sortOrder: 3 },
      { title: "Conduit secured within 3ft of every box/fitting", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Support & Fastening", sortOrder: 4 },
      { title: "Conduit supported every 10ft on horizontal runs", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Support & Fastening", sortOrder: 5 },
      { title: "Approved straps/clamps/hangers used", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Support & Fastening", sortOrder: 6 },
      { title: "No sagging or unsupported spans", necReference: "NEC 358.30", sinceCode: "2008", sectionName: "Support & Fastening", sortOrder: 7 },
      { title: "All connections use approved fittings", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Fittings & Connections", sortOrder: 8 },
      { title: "Anti-short bushings (red heads) installed", necReference: "NEC 300.4(G)", sinceCode: "2008", sectionName: "Fittings & Connections", sortOrder: 9 },
      { title: "No open conduit ends without fittings", necReference: "NEC 300.15", sinceCode: "2008", sectionName: "Fittings & Connections", sortOrder: 10 },
      { title: "All fittings tight, conduit does not spin", necReference: "NEC 358.42", sinceCode: "2008", sectionName: "Fittings & Connections", sortOrder: 11 },
      { title: "Grounding through conduit path maintained", necReference: "NEC 250.118", sinceCode: "2008", sectionName: "Fittings & Connections", sortOrder: 12 },
      { title: "No more than 360 degrees total bends between pull points", necReference: "NEC 358.26", sinceCode: "2008", sectionName: "Bends & Routing", sortOrder: 13 },
      { title: "Bends smooth, no kinks or crimps", necReference: "NEC 358.24", sinceCode: "2008", sectionName: "Bends & Routing", sortOrder: 14 },
      { title: "Factory elbows or properly bent with bender", necReference: "NEC 358.24", sinceCode: "2008", sectionName: "Bends & Routing", sortOrder: 15 },
      { title: "All junction/pull boxes accessible", necReference: "NEC 314.29", sinceCode: "2008", sectionName: "Boxes", sortOrder: 16 },
      { title: "Covers in place on all boxes", necReference: "NEC 314.28(C)", sinceCode: "2008", sectionName: "Boxes", sortOrder: 17 },
      { title: "Box size adequate for conductor count", necReference: "NEC 314.16", sinceCode: "2008", sectionName: "Boxes", sortOrder: 18 },
      { title: "All boxes metal and properly grounded", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Boxes", sortOrder: 19 },
      { title: "No open splices outside boxes", necReference: "NEC 300.15", sinceCode: "2008", sectionName: "Boxes", sortOrder: 20 },
      { title: "Wire type THHN/THWN", necReference: "NEC 310.104", sinceCode: "2008", sectionName: "Conductors", sortOrder: 21 },
      { title: "Color coding followed (BK/RD/BL=hot, WH=neutral, GR=gnd)", necReference: "NEC 200.6/250.119", sinceCode: "2008", sectionName: "Conductors", sortOrder: 22 },
      { title: "No visible damage to conductor insulation", necReference: "NEC 110.12", sinceCode: "2008", sectionName: "Conductors", sortOrder: 23 },
      { title: "Conduit fill within allowable percentage", necReference: "NEC Ch.9 Table 1", sinceCode: "2008", sectionName: "Conductors", sortOrder: 24 },
    ],
  },
  {
    roomType: "hvac",
    displayName: "HVAC Electrical",
    chicagoOnly: false,
    checkItems: [
      { title: "Disconnect within line of sight of equipment", necReference: "NEC 440.14", sinceCode: "2008", sectionName: "General", sortOrder: 1 },
      { title: "Wire size correct for rated load", necReference: "NEC 440.35", sinceCode: "2008", sectionName: "General", sortOrder: 2 },
      { title: "Equipment properly grounded", necReference: "NEC 250.110", sinceCode: "2008", sectionName: "General", sortOrder: 3 },
      { title: "All HVAC wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 4 },
      { title: "Flex conduit or liquidtight at unit connection", necReference: "NEC 348/350", sinceCode: "2008", sectionName: "General", sortOrder: 5 },
    ],
  },
  {
    roomType: "smoke_co",
    displayName: "Smoke & CO Detectors",
    chicagoOnly: false,
    checkItems: [
      { title: "Smoke detector in every bedroom", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Smoke", sortOrder: 1 },
      { title: "Smoke detector on every floor", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Smoke", sortOrder: 2 },
      { title: "Smoke detectors interconnected", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "Smoke", sortOrder: 3 },
      { title: "CO detectors within 15ft of sleeping areas", necReference: "IL CO Detector Act", sinceCode: "chicago", sectionName: "CO", sortOrder: 4 },
      { title: "Detectors hardwired with battery backup", necReference: "Chicago Bldg Code", sinceCode: "chicago", sectionName: "General", sortOrder: 5 },
    ],
  },
  {
    roomType: "laundry",
    displayName: "Laundry",
    chicagoOnly: false,
    checkItems: [
      { title: "GFCI protection on receptacles within 6ft of sink", necReference: "NEC 210.8(A)", sinceCode: "2008", sectionName: "GFCI Protection", sortOrder: 1 },
      { title: "Dedicated circuit for washing machine", necReference: "NEC 210.52(F)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 2 },
      { title: "Dryer circuit properly sized (240V/30A)", necReference: "NEC 210.19(A)(3)", sinceCode: "2008", sectionName: "Circuits", sortOrder: 3 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 4 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 5 },
    ],
  },
  {
    roomType: "office",
    displayName: "Office",
    chicagoOnly: false,
    checkItems: [
      { title: "AFCI protection on circuits", necReference: "NEC 210.12(A)", sinceCode: "2014", sectionName: "AFCI Protection", sortOrder: 1 },
      { title: "Adequate receptacle count for workspace", necReference: "NEC 210.52(A)", sinceCode: "2008", sectionName: "Receptacles", sortOrder: 2 },
      { title: "All wiring in metal conduit", necReference: "Chicago Code", sinceCode: "chicago", sectionName: "Chicago Requirements", sortOrder: 3 },
      { title: "Cover plates in place", necReference: "NEC 406.6", sinceCode: "2008", sectionName: "General Condition", sortOrder: 4 },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  // Seed room templates
  for (const template of ROOM_TEMPLATES) {
    await db.roomTemplate.upsert({
      where: { roomType: template.roomType },
      update: { displayName: template.displayName, checkItems: template.checkItems, chicagoOnly: template.chicagoOnly },
      create: template,
    });
    console.log(`  Template: ${template.displayName}`);
  }

  // Create admin user
  const adminPassword = await bcrypt.hash("Admin1234!", 12);
  const admin = await db.user.upsert({
    where: { email: "admin@easyhs.us" },
    update: {},
    create: {
      email: "admin@easyhs.us",
      name: "Admin User",
      role: "ADMIN",
      passwordHash: adminPassword,
    },
  });
  console.log("  Admin user: admin@easyhs.us / Admin1234!");

  // Create dispatcher
  const dispPassword = await bcrypt.hash("Dispatch1234!", 12);
  const dispatcher = await db.user.upsert({
    where: { email: "dispatch@easyhs.us" },
    update: {},
    create: {
      email: "dispatch@easyhs.us",
      name: "Main Dispatcher",
      role: "DISPATCHER",
      passwordHash: dispPassword,
    },
  });
  console.log("  Dispatcher: dispatch@easyhs.us / Dispatch1234!");

  // Create inspector
  const inspPassword = await bcrypt.hash("Inspector1234!", 12);
  const inspector = await db.user.upsert({
    where: { email: "inspector@easyhs.us" },
    update: {},
    create: {
      email: "inspector@easyhs.us",
      name: "John Inspector",
      phone: "(312) 555-0001",
      role: "INSPECTOR",
      passwordHash: inspPassword,
    },
  });
  console.log("  Inspector: inspector@easyhs.us / Inspector1234!");

  console.log("Seeding complete!");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
