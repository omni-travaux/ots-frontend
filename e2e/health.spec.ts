import { test, expect } from '@playwright/test'

test('dev server on 3000 serves the app', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
})
