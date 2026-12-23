const { test, expect } = require('@playwright/test')
const { mockApi } = require('./mockApi')

const ALL_NODES = [{ id: 1, path: '/Alpha' }, { id: 5, path: '/Beta' }]

// Fails every matching request until recover() is called.
async function failUntilRecovered (page, url, json) {
  let failing = true
  await page.route(url, route => failing
    ? route.fulfill({ status: 500, json: {} })
    : route.fulfill({ json }))
  return () => { failing = false }
}

test('a failed session check offers a retry instead of the login page', async ({ page }) => {
  const errors = []
  page.on('pageerror', e => errors.push(e))
  await mockApi(page)
  const recover = await failUntilRecovered(page, '**/chakra_auth/whoami/', { id: 1 })

  await page.goto('/menu/')
  await expect(page.getByRole('alert').filter({ hasText: 'The server ran into a problem' })).toBeVisible()
  expect(page.url()).toContain('/menu/')

  recover()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0)
  await expect(page.getByText('Edit menu Structure:')).toBeVisible()
  expect(errors).toEqual([])
})

test('a failed folder list shows an error and loads on retry', async ({ page }) => {
  const errors = []
  page.on('pageerror', e => errors.push(e))
  await mockApi(page)
  const recover = await failUntilRecovered(page, '**/user_permissions/get_all_folders/', ALL_NODES)

  await page.goto('/home/1/')
  await page.getByRole('button', { name: /publish all/i }).click()
  const dialog = page.getByRole('presentation')
  await expect(dialog.getByRole('alert')).toContainText('The server ran into a problem')

  recover()
  await dialog.getByRole('button', { name: 'Retry' }).click()
  await expect(dialog.getByRole('alert')).toHaveCount(0)
  await expect(dialog.getByLabel('Folder')).toBeVisible()
  expect(errors).toEqual([])
})
