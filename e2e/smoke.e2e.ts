import { test, expect } from '@playwright/test'

test('home page renders its primary content', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: "Hey, I'm John Dennehy, a full-stack software developer." })).toBeVisible()
})

test('navigation reaches the portfolio, project detail, and contact pages', async ({ page }) => {
  await page.goto('/')

  await page.locator('#header').getByRole('link', { name: 'PORTFOLIO' }).click()
  await expect(page).toHaveURL(/\/portfolio$/)
  await expect(page.getByRole('heading', { name: 'Movies App' })).toBeVisible()

  await page.getByRole('link', { name: 'VIEW PROJECT' }).first().click()
  await expect(page).toHaveURL(/\/portfolio\/0$/)
  await expect(page.getByRole('heading', { name: 'Movies App' })).toBeVisible()
  await expect(page.getByText(/provides information on movies and TV shows/)).toBeVisible()

  await page.locator('#header').getByRole('link', { name: 'CONTACT ME' }).click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.getByRole('heading', { name: 'Get In Touch' })).toBeVisible()
})
