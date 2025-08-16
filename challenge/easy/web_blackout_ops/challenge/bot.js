const puppeteer = require("puppeteer");

const visitReport = async (url, admin_email, admin_password) => { // 봇은 서버 내부에서 실행되고 만약 외부 url을 접근하고 다시 돌아올때 경로가 막힐 수 있음 
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--ignore-certificate-errors",
      "--disable-dev-shm-usage",
      "--disable-infobars",
      "--disable-background-networking",
      "--disable-default-apps",
      "--disable-extensions",
      "--disable-gpu",
      "--disable-sync",
      "--disable-translate",
      "--hide-scrollbars",
      "--metrics-recording-only",
      "--no-first-run",
      "--safebrowsing-disable-auto-update",
      "--media-cache-size=1",
      "--disk-cache-size=1",
      "--disable-setuid-sandbox",
      "--js-flags=--noexpose_wasm,--jitless",
    ],
  });

  const page = await browser.newPage();

  try {
    await page.goto("http://127.0.0.1:1337/", {
      waitUntil: "networkidle0",
    });

    await page.evaluate(
      (user, pass) => {
        document.querySelector("input[id=email]").value = user;
        document.querySelector("input[id=password]").value = pass;
        document.querySelector("button[type=submit]").click();
      },
      admin_email,
      admin_password
    );

    await page.waitForNavigation();

    await page.goto(url)
    
    await page.waitForNavigation();

    await page.waitForTimeout(3000);
  } catch (err) {
    console.error("Error visiting the page:", err);
    await browser.close();
  } finally {
    await browser.close();
  }
};

module.exports = { visitReport };
