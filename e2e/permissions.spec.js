const { test, expect } = require('@playwright/test')
const { mockApi } = require('./mockApi')

const FOLDERS = [{ id: 1, path: '/Alpha' }, { id: 2, path: '/Beta' }]
const PERMISSIONS = [{ id: 9, role: 'nod', user: { full_name: 'Asha Rao', email: 'asha@example.org' } }]

async function openManage (page, { folders = { json: FOLDERS }, permissions = { json: PERMISSIONS } } = {}) {
  await mockApi(page)
  await page.route('**/user_permissions/get_all_folders/', route => route.fulfill(folders))
  await page.route('**/user_permissions/get_josh_folders/', route => route.fulfill(folders))
  await page.route('**/user_permissions/?role=*', route => route.fulfill(permissions))
  await page.goto('/permissions/manage/')
}

async function viewAccess (page) {
  await page.locator('.MuiSelect-select').click()
  await page.getByRole('option', { name: 'Node Maintainer' }).click()
  await page.getByLabel('Folder').click()
  await page.getByRole('option', { name: '/Beta' }).click()
  await page.getByRole('button', { name: 'View Access' }).click()
}

test.describe('manage permissions', () => {
  test('lists who has access to a folder', async ({ page }) => {
    await openManage(page)
    await viewAccess(page)
    await expect(page.getByText('asha@example.org')).toBeVisible()
  })

  test('reports a failed lookup and allows another try', async ({ page }) => {
    await openManage(page, { permissions: { status: 404, json: {} } })
    await viewAccess(page)
    await expect(page.getByText('Something went wrong!').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'View Access' })).toBeEnabled()
  })

  test('stays usable when the folder list cannot be loaded', async ({ page }) => {
    await openManage(page, { folders: { status: 500, json: {} } })
    await page.getByLabel('Folder').click()
    await expect(page.getByRole('button', { name: 'View Access' })).toBeVisible()
  })
})
