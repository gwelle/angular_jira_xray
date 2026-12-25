/// <reference types="mocha" />

import { By, until, WebDriver, WebElement } from 'selenium-webdriver';
import assert from "assert";
import {randomFirstName, randomLastName, randomEmail, randomPasswordPair} from '../support/random-testing-utils.ts';
import { buildDriver, quitDriver } from '../support/driver.ts';
import { openRegistrationPage, loadFormElements, fillFormElements, clickSubmitButton} from '../actions/registration.action.ts';
import type { RegistrationFormLocators, RegistrationFormValues } from '../actions/registration.action.ts';

import { performance } from 'node:perf_hooks';

const REGISTRATION_URL = process.env['REGISTRATION_URL'];
const LOGIN_URL = process.env['LOGIN_URL'];
let driver: WebDriver;
let registrationFormLocators: RegistrationFormLocators;
let registrationFormElements: RegistrationFormValues;

let elements : Record<string, WebElement> = {};
let start: number;
let end: number;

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

/**
 * Helper function to check if an element is displayed
 * @param element The WebElement to check
 * @returns A promise that resolves to true if the element is displayed, false otherwise
 */
async function isElementDisplayed(element: WebElement): Promise<boolean> {
  const isDisplayed = await element.isDisplayed();
  return isDisplayed;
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
    start = performance.now();
    driver = await buildDriver({browser: 'chrome', headless: false});
    end = performance.now();
    console.log(`1 - Initialisation du navigateur : ${(end - start).toFixed(2)} ms`);

    start = performance.now();
    await openRegistrationPage(driver, REGISTRATION_URL!);
    end = performance.now();
    console.log(`2 - Ouverture de la page : ${(end - start).toFixed(2)} ms`);

    start = performance.now();
    elements = await loadFormElements(driver, registrationFormLocators, 20000);    
    end = performance.now();
    console.log(`3 - Récupération des éléments : ${(end - start).toFixed(2)} ms`);
  });

  afterEach(async () => {
    await driver.wait(async () => {
      const readyState = await driver.executeScript("return document.readyState");
      return readyState === "complete";
    }, 20000);

    await quitDriver();
  });

  it('should register a new user successfully', async () => {

    start = performance.now();
    // Act
    await fillFormElements(elements, registrationFormElements);
    end = performance.now();
    console.log(`4 - Remplissage : ${(end - start).toFixed(2)} ms`);

    start = performance.now();
    await clickSubmitButton(elements["button"]!);
    end = performance.now();
    console.log(`5a - Clic sur le bouton : ${(end - start).toFixed(2)} ms`);

    start = performance.now();
    // Assert: Verify that the user is redirected to the login page and the email input is visible
    await driver.wait(until.urlIs(LOGIN_URL!), 15000);
    end = performance.now();
    console.log(`5b - Attente de redirection : ${(end - start).toFixed(2)} ms`);

    start = performance.now();
    // Assert: Verify that the success alert is displayed
    const alert = await driver.wait(until.elementLocated(By.css('.alert-success')),5000);
    await driver.wait(until.elementIsVisible(alert), 5000);
    
    // Get the text content of the alert
    const alertText = await alert.getText();
    end = performance.now();
    console.log(`6 - Confirmation : ${(end - start).toFixed(2)} ms`);

    assert.strictEqual(alertText.trim(),'Votre compte a été créé avec succès.');
  });

});