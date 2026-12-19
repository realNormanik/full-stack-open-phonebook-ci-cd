import { test, expect } from '@playwright/test'

test.describe('Phonebook', () => {
  test('front page can be opened', async ({ page }) => {
    await page.goto('')
    await expect(page.getByRole('heading', { name: 'Phonebook' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Add a new contact' })).toBeVisible()
  })

  test('a new contact can be added and deleted', async ({ page }) => {
    const name = `E2E Tester ${Date.now()}`

    await page.goto('')

    await page.getByLabel('Name', { exact: true }).fill(name)
    await page.getByLabel('Number', { exact: true }).fill('040-1234567')
    await page.getByRole('button', { name: 'Add contact' }).click()

    await expect(page.getByText(`Added ${name}`)).toBeVisible()
    await expect(page.getByText(name, { exact: true })).toBeVisible()

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: `Delete ${name}` }).click()

    await expect(page.getByText('Person deleted')).toBeVisible()
    await expect(page.getByText(name, { exact: true })).not.toBeVisible()
  })
})
