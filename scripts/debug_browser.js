import { chromium } from 'playwright';

(async () => {
    console.log('Starting Playwright...');
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));
    
    page.on('response', response => {
        if (!response.ok()) {
            console.log('BROWSER HTTP ERROR:', response.status(), response.url());
        }
    });

    console.log('Navigating to http://localhost:3001...');
    await page.goto('http://localhost:3001');
    
    // Wait a moment for rendering
    await page.waitForTimeout(2000);
    
    console.log('Closing browser...');
    await browser.close();
})();
