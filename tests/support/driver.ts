import { Builder, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome.js';
import { Options as FirefoxOptions } from 'selenium-webdriver/firefox.js';
import { Options as SafariOptions } from 'selenium-webdriver/safari.js';

let driver: WebDriver;

type DriverConfig = {
  browser: 'chrome' | 'firefox' | 'safari';
  headless?: boolean;
  insecureCerts?: boolean;
  pageLoadStrategy?: 'normal' | 'eager' | 'none';
  customOptions?: string[]; // Additional custom options for the browser
};

/**
 * Helper function to build a WebDriver instance with specified options
 * @param {DriverConfig} config The configuration object for the WebDriver instance
 * @returns {Promise<WebDriver>} A promise that resolves with the WebDriver instance
 */
export async function buildDriver({
    browser,
    headless = true,
    insecureCerts = true,
    pageLoadStrategy = 'eager',
    customOptions = []
}: DriverConfig): Promise<WebDriver> {

    const builder = new Builder().forBrowser(browser);

    switch (browser) {

    case 'chrome': {
      const options = new ChromeOptions();

      options.setPageLoadStrategy(pageLoadStrategy);
      options.setAcceptInsecureCerts(insecureCerts);

      if (headless) {
        options.addArguments('--headless=new');
      }

      if (customOptions.length > 0) {
        options.addArguments(...customOptions);
      }

      return builder
        .setChromeOptions(options)
        .build();
    }

    case 'firefox': {
      const options = new FirefoxOptions();

      options.setPageLoadStrategy(pageLoadStrategy);
      options.setAcceptInsecureCerts(insecureCerts);

      if (headless) {
        options.addArguments('-headless');
      }

      if (customOptions.length > 0) {
        options.addArguments(...customOptions);
      }

      return builder
        .setFirefoxOptions(options)
        .build();
    }

    case 'safari': {
      if (headless) {
        throw new Error(
          'Safari does not support headless mode through this configuration.'
        );
      }

      if (customOptions.length > 0) {
        throw new Error(
          'Custom browser arguments are not supported for Safari here.'
        );
      }

      const options = new SafariOptions();

      options.setPageLoadStrategy(pageLoadStrategy);
      options.setAcceptInsecureCerts(insecureCerts);

      return builder
        .setSafariOptions(options)
        .build();
    }

    default:
      throw new Error(`Unsupported browser: ${browser}`);
  }
}

/**
 * Helper function to quit the WebDriver instance and reset the driver variable
 * @returns {Promise<void>} A promise that resolves when the WebDriver is quit
 */
export async function quitDriver(): Promise<void> {  
    if (driver) {
        await driver.quit();
        driver = undefined as unknown as WebDriver; // Reset the driver variable after quitting
    }
}