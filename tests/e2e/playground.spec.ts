import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Cookies', exact: true }).click()
})

test('equal cookie choices allow direct acceptance and refusal', async ({ page }) => {
  await page.getByRole('button', { name: 'A · Equal' }).click()
  await expect(page.getByText(/No findings/)).toBeVisible()
  await page.getByRole('button', { name: 'Accept all' }).click()
  await expect(page.getByText('All cookies accepted')).toBeVisible()
  await page.getByRole('button', { name: 'Show banner again' }).click()
  await page.getByRole('button', { name: 'Reject all' }).click()
  await expect(page.getByText('Optional cookies rejected')).toBeVisible()
})

test('highlight focuses the subtle refusal without choosing it', async ({ page }) => {
  await page.getByRole('button', { name: 'B · Subtle' }).click()
  await expect(page.getByText('Visual hint')).toBeVisible()
  await page.getByRole('button', { name: /Highlight Reject all/ }).click()
  const reject = page.getByRole('button', { name: 'Reject all', exact: true })
  await expect(reject).toBeFocused()
  await expect(reject).toHaveCSS('outline-style', 'solid')
  await expect(page.getByRole('status')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Optional cookies rejected')).toBeVisible()
})

test('indirect refusal needs a second screen and preserves the first audit', async ({ page }) => {
  await page.getByRole('button', { name: 'C · Extra step' }).click()
  const finding = page.getByText('Rejecting takes an extra step')
  await expect(finding).toBeVisible()
  const reject = page.getByRole('button', { name: 'Reject all' })
  await expect(reject).toHaveCount(0)
  await page.getByRole('button', { name: 'Manage preferences' }).click()
  await reject.click()
  await expect(page.getByText('Optional cookies rejected')).toBeVisible()
  await expect(finding).toBeVisible()
  await page.getByRole('button', { name: /Reset/ }).click()
  await expect(page.getByRole('button', { name: 'Manage preferences' })).toBeVisible()
})

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('button', { name: 'Checkout' }).click()
  })

  test('removing the preselected extra clears the finding and lowers the total', async ({ page }) => {
    const finding = page.getByText('Preselected paid extra')
    await expect(finding).toBeVisible()
    await expect(page.locator('.total')).toContainText('₪125')
    await page.getByRole('button', { name: /Locate checkbox/ }).click()
    await expect(page.getByRole('checkbox')).toBeFocused()
    await page.keyboard.press('Space')
    await expect(finding).toHaveCount(0)
    await expect(page.locator('.total')).toContainText('₪100')
    await page.getByRole('button', { name: /Reset/ }).click()
    await expect(finding).toBeVisible()
  })

  test('returning to a manual choice preserves consent', async ({ page }) => {
    await page.getByRole('button', { name: 'Opt-in' }).click()
    const insurance = page.getByRole('checkbox')
    await expect(insurance).not.toBeChecked()
    await insurance.check()
    await expect(page.getByText('Insurance added manually')).toBeVisible()
    await page.getByRole('button', { name: /Review order/ }).click()
    await page.getByRole('button', { name: /Back to checkout/ }).click()
    await expect(insurance).toBeChecked()
    await expect(page.getByText('Choice restored')).toBeVisible()
    await expect(page.getByText(/No active findings/)).toBeVisible()
  })

  test('late observation stays uncertain until a manual choice', async ({ page }) => {
    await page.getByRole('button', { name: 'Late start' }).click()
    const limitation = page.getByText('Insufficient evidence')
    await expect(limitation).toBeVisible()
    await expect(page.getByText(/No active findings/)).toHaveCount(0)
    const insurance = page.getByRole('checkbox')
    await insurance.uncheck()
    await expect(page.getByText('Insurance is off')).toBeVisible()
    await insurance.check()
    await expect(page.getByText('Insurance added manually')).toBeVisible()
    await page.getByRole('button', { name: /Reset/ }).click()
    await expect(limitation).toBeVisible()
  })
})
