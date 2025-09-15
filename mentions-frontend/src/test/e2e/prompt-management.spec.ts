import { test, expect } from '@playwright/test'

test.describe('Prompt Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display prompt manager', async ({ page }) => {
    await expect(page.getByText('Create New Prompt')).toBeVisible()
  })

  test('should create a new prompt', async ({ page }) => {
    await page.getByRole('button', { name: /create new prompt/i }).click()
    
    await page.getByLabel(/prompt title/i).fill('Test Prompt')
    await page.getByLabel(/prompt content/i).fill('Test prompt content')
    
    await page.getByRole('button', { name: /create prompt/i }).click()
    
    await expect(page.getByText('Prompt created successfully')).toBeVisible()
  })
})
