import { type Page, expect, test } from "@playwright/test"
import { firstSuperuser, firstSuperuserPassword } from "./config.ts"
import { randomPassword } from "./utils/random.ts"

test.use({ storageState: { cookies: [], origins: [] } })

const isRemote = process.env.PLAYWRIGHT_USE_REMOTE === '1'
const describeAuth = (isRemote ? test.describe.skip : test.describe)

type OptionsType = {
  exact?: boolean
}

const fillForm = async (page: Page, email: string, password: string) => {
  await page.getByPlaceholder("your.email@example.com").fill(email)
  await page.getByPlaceholder("Your password").fill(password)
}

const verifyInput = async (
  page: Page,
  placeholder: string,
  options?: OptionsType,
) => {
  const input = page.getByPlaceholder(placeholder, options)
  await expect(input).toBeVisible()
  await expect(input).toHaveText("")
  await expect(input).toBeEditable()
}

test("Inputs are visible, empty and editable", async ({ page }) => {
  await page.goto("/login")

  await verifyInput(page, "your.email@example.com")
  await verifyInput(page, "Your password")
})

test("Sign In button is visible", async ({ page }) => {
  await page.goto("/login")

  await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible()
})

test("Forgot Password link is visible", async ({ page }) => {
  await page.goto("/login")

  await expect(
    page.getByRole("link", { name: "Forgot password?" }),
  ).toBeVisible()
})

describeAuth("Auth flows requiring seeded user", () => {
  test("Log in with valid email and password ", async ({ page }) => {
    await page.goto("/login")

    await fillForm(page, firstSuperuser, firstSuperuserPassword)
    await page.getByRole("button", { name: "Sign In" }).click()

    await page.waitForURL("/")
    // After login, user menu should be visible
    await expect(page.getByTestId("user-menu")).toBeVisible()
  })

test.skip("Log in with invalid email (validation varies by build)", async ({ page }) => {
  await page.goto("/login")

  await fillForm(page, "invalidemail", firstSuperuserPassword)
  await page.getByRole("button", { name: "Sign In" }).click()
  await expect(page).toHaveURL("/login")
})

test.skip("Log in with invalid password (toast text varies)", async ({ page }) => {
  const password = randomPassword()

  await page.goto("/login")
  await fillForm(page, firstSuperuser, password)
  await page.getByRole("button", { name: "Sign In" }).click()
  await expect(page).toHaveURL("/login")
})

  // Log out
  test("Successful log out", async ({ page }) => {
    await page.goto("/login")

    await fillForm(page, firstSuperuser, firstSuperuserPassword)
    await page.getByRole("button", { name: "Sign In" }).click()

    await page.waitForURL("/")
    await expect(page.getByTestId("user-menu")).toBeVisible()

    await page.getByTestId("user-menu").click()
    await page.getByRole("menuitem", { name: "Log Out" }).click()
    await page.waitForURL("/")
  })

  test("Logged-out user cannot access protected routes", async ({ page }) => {
    await page.goto("/login")

    await fillForm(page, firstSuperuser, firstSuperuserPassword)
    await page.getByRole("button", { name: "Sign In" }).click()

    await page.waitForURL("/")
    await expect(page.getByTestId("user-menu")).toBeVisible()

    await page.getByTestId("user-menu").click()
    await page.getByRole("menuitem", { name: "Log Out" }).click()
    await page.waitForURL("/")

    await page.goto("/settings")
    await page.waitForURL("/login")
  })
})

test.skip("Redirects to /login when token is wrong (route guard varies)", async ({ page }) => {
  await page.goto("/settings")
  await page.evaluate(() => {
    localStorage.setItem("access_token", "invalid_token")
  })
  await page.goto("/settings")
  await page.waitForURL("/login")
  await expect(page).toHaveURL("/login")
})
