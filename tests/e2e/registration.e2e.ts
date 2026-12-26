/// <reference types="mocha" />

import assert from "assert";
import { By, until, WebDriver, WebElement } from 'selenium-webdriver';
import {randomFirstName, randomLastName, randomEmail, randomPasswordPair} from '../support/random-testing-utils.ts';
import { buildDriver, quitDriver } from '../config/driver.ts';
import { measurePerformance } from '../helpers/performance.helpers.ts';
import { openRegistrationPage, loadFormElements, fillFormElements, 
  clickSubmitButton,
  waitForElement} from '../actions/registration.action.ts';
import type { RegistrationFormLocators, RegistrationFormValues } from '../actions/registration.action.ts';

const REGISTRATION_URL = process.env['REGISTRATION_URL'];
const LOGIN_URL = process.env['LOGIN_URL'];
let driver: WebDriver;
let registrationFormLocators: RegistrationFormLocators;
let registrationFormElements: RegistrationFormValues;

let elements : Record<string, WebElement> = {};

/**
 * Helper function to set up the WebDriver and environment variables
 * @returns {Promise<void>} A promise that resolves when the setup is complete
 * @throws {Error} If REGISTRATION_URL or LOGIN_URL is not defined
 */
async function setUp(): Promise<void> {
  if (!REGISTRATION_URL || !LOGIN_URL) {
      throw new Error('REGISTRATION_URL or LOGIN_URL is not defined');
  }
}

describe('registration with success', function() {

  // Arrangement
  before(async () => {
    await setUp();
    registrationFormLocators = {
      email: By.id('email'),
      plainPassword: By.id('plainPassword'),
      confirmationPassword: By.id('confirmationPassword'),
      firstName: By.id('firstName'),
      lastName: By.id('lastName'),
      button: By.css('button[type="submit"]')
    };

    const { plainPassword, confirmationPassword } = randomPasswordPair();
    registrationFormElements = {
      email: randomEmail(),
      plainPassword: plainPassword,
      confirmationPassword: confirmationPassword,
      firstName: randomFirstName(),
      lastName: randomLastName(),
     };
  });

  beforeEach(async () => {
      await measurePerformance(
        '1 - Initialisation du navigateur', 
        async () => driver = await buildDriver({browser: 'chrome', headless: false})
      );

      await measurePerformance(
        '2 - Ouverture de la page', 
        async () => await openRegistrationPage(driver, REGISTRATION_URL!)
      );

      elements = await measurePerformance(
        '3 - Récupération des éléments', 
        async () => await loadFormElements(driver, registrationFormLocators, 20000)
      );
  });

  afterEach(async () => {
    await driver.wait(async () => {
      const readyState = await driver.executeScript("return document.readyState");
      return readyState === "complete";
    }, 20000);
    
    await quitDriver();
  });

  it('should register a new user successfully', async () => {

    await measurePerformance(
      '4 - Remplissage',  
      async () => await fillFormElements(elements, registrationFormElements)
    );

    await measurePerformance(
      '5a - Clic sur le bouton',  
      async () => await clickSubmitButton(elements["button"]!)
    );

    await measurePerformance(
      '5b - Attente de redirection',  
      async () => {
        // Assert: Verify that the user is redirected to the login page
        return driver.wait(until.urlIs(LOGIN_URL!), 15000)
      }
      
    );

    await measurePerformance(
      '6 - Confirmation', 
      async () => {
        // Assert: Verify that the success alert is displayed
        const alert = await waitForElement(driver, By.css('.alert-success'), 5000);
        const alertText = await alert.getText();
        assert.strictEqual(alertText.trim(),'Votre compte a été créé avec succès.');
    });
  });
});