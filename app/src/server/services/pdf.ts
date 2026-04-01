import puppeteer from "puppeteer";

export async function generateInspectionPdf(inspectionId: string, baseUrl: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 900 });

    const url = `${baseUrl}/api/pdf/render?id=${inspectionId}`;
    await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });

    const pdf = await page.pdf({
      format: "Letter",
      printBackground: true,
      margin: { top: "0.5in", right: "0.5in", bottom: "0.5in", left: "0.5in" },
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
