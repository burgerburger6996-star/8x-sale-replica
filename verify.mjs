import { chromium } from 'playwright-core'
import { spawn } from 'child_process'
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
const server = spawn('npx', ['vite', 'preview', '--port', '5191', '--strictPort'], { stdio: 'ignore' })
await new Promise(r => setTimeout(r, 3500))
const browser = await chromium.launch({ executablePath: exe })
const log = []
const check = (name, ok, extra = '') => { log.push(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) process.exitCode = 1 }
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 959 } })
  page.on('console', m => { if (m.type() === 'error') log.push('CONSOLE ERROR ' + m.text()) })
  page.on('pageerror', e => log.push('PAGE ERROR ' + e.message))
  const shot = async n => { await page.waitForTimeout(650); await page.screenshot({ path: `screenshots/${n}.png` }) }
  const scrollToEl = async sel => { await page.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await page.waitForTimeout(900) }
  await page.goto('http://localhost:5191/', { waitUntil: 'networkidle' })
  await shot('01-hero')
  check('hero headline', await page.locator('h1').innerText().then(t => /QUALIFIED MEETINGS/i.test(t)))
  check('status card', await page.locator('.statuscard').isVisible())
  const beamTop = await page.evaluate(() => document.querySelector('.beamfill').style.transform)
  await scrollToEl('.factory'); await shot('02-factory')
  check('gate lit on scroll', await page.locator('.gate.lit').count() > 0, `lit=${await page.locator('.gate.lit').count()}`)
  await scrollToEl('.calendar'); await shot('03-calendar')
  await scrollToEl('.campaign')
  await page.locator('.tab').nth(2).click(); await page.waitForTimeout(700); await shot('04-campaign-tab3')
  check('campaign tab swap', (await page.locator('.panel h3').innerText()).includes('source of truth'))
  await scrollToEl('.checked')
  await page.locator('.pills3 button').nth(1).click(); await page.waitForTimeout(600); await shot('05-checked-claim')
  check('checked card swap', (await page.locator('.checkcard h3').innerText()).includes('checked'))
  await page.locator('.pills3 button').nth(0).click(); await page.waitForTimeout(400)
  await scrollToEl('.dashboard'); await page.waitForTimeout(1200); await shot('06-dashboard')
  const counter = await page.locator('[data-count="1180"]').first().innerText()
  check('counter scrubbed up', parseInt(counter.replace(',', '')) > 400, counter)
  await page.locator('.dashbtns button').nth(2).click(); await page.waitForTimeout(900); await shot('07-dashboard-meetings')
  check('dashboard meetings panel', await page.locator('table.meets').isVisible())
  await scrollToEl('.orbit'); await page.waitForTimeout(1500); await shot('08-orbit')
  const stmt1 = await page.locator('.orbit .stmt h3').innerText()
  await page.locator('.orbittabs button').nth(7).click(); await page.waitForTimeout(1300); await shot('09-orbit-meetings')
  const stmt2 = await page.locator('.orbit .stmt h3').innerText()
  check('orbit node advance', stmt1 !== stmt2, `${stmt1} -> ${stmt2}`)
  await scrollToEl('.pricing'); await page.waitForTimeout(1400); await shot('10-pricing-globe')
  check('tiers no prices', !(await page.locator('.tiers').innerText()).match(/\$\d/))
  await scrollToEl('.faqsec')
  await page.locator('.faqtab').nth(6).click(); await page.waitForTimeout(600); await shot('11-faq-pricing')
  check('faq swap', (await page.locator('.faqans p').innerText()).includes('quoted per campaign'))
  await page.locator('.askbox input').fill('What markets?')
  await page.locator('.askbox button').click(); await page.waitForTimeout(300)
  check('ask not submitted', page.url().endsWith('/'))
  await scrollToEl('.cta-sec'); await shot('12-cta')
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(1000); await shot('13-footer')
  const beamBottom = await page.evaluate(() => document.querySelector('.beamfill').style.transform)
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(900)
  const beamBack = await page.evaluate(() => document.querySelector('.beamfill').style.transform)
  const sy = s => parseFloat(s.match(/scaleY\(([\d.]+)\)/)[1])
  check('beam draws down and reverses up', sy(beamBottom) > 0.8 && sy(beamBack) < sy(beamBottom) && Math.abs(sy(beamBack) - sy(beamTop)) < 0.02, `${beamTop} ${beamBottom} ${beamBack}`)
  await scrollToEl('.dashboard'); await page.waitForTimeout(600)
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700)
  const counterBack = await page.locator('[data-count="1180"]').first().innerText()
  check('counter reverses on scroll up', parseInt(counterBack.replace(',', '')) < 400, counterBack)
  check('no h-overflow desktop', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    await page.evaluate(() => document.documentElement.scrollWidth + ' vs ' + innerWidth))
  // reps + mega menu
  await page.goto('http://localhost:5191/reps', { waitUntil: 'networkidle' }); await shot('14-reps')
  await page.locator('.mega > a').hover(); await page.waitForTimeout(600); await shot('15-reps-megamenu')
  check('mega menu visible', await page.locator('.megamenu').evaluate(el => getComputedStyle(el).opacity === '1'))
  await page.evaluate(() => scrollTo(0, innerHeight * 2.2)); await page.waitForTimeout(800); await shot('16-reps-steps')
  await page.goto('http://localhost:5191/pricing', { waitUntil: 'networkidle' }); await shot('17-pricing-doc')
  check('pricing doc narrow white', await page.locator('.doc').evaluate(el => el.offsetWidth <= 720))
  await page.goto('http://localhost:5191/dialer', { waitUntil: 'networkidle' }); await shot('18-dialer')
  await page.evaluate(() => scrollTo(0, innerHeight * 2.4)); await page.waitForTimeout(800); await shot('19-dialer-features')
  // mobile
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 } })
  for (const [path, name] of [['/', '20-mobile-hero'], ['/reps', '21-mobile-reps'], ['/pricing', '22-mobile-pricing'], ['/dialer', '23-mobile-dialer']]) {
    await mob.goto('http://localhost:5191' + path, { waitUntil: 'networkidle' }); await mob.waitForTimeout(700)
    await mob.screenshot({ path: `screenshots/${name}.png` })
    check('no h-overflow mobile ' + path, await mob.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      await mob.evaluate(() => document.documentElement.scrollWidth + ' vs ' + innerWidth))
  }
  await mob.goto('http://localhost:5191/', { waitUntil: 'networkidle' })
  await mob.evaluate(() => document.querySelector('.orbit').scrollIntoView()); await mob.waitForTimeout(1000)
  await mob.screenshot({ path: 'screenshots/24-mobile-orbit.png' })
} finally {
  console.log(log.join('\n'))
  await browser.close(); server.kill()
}
