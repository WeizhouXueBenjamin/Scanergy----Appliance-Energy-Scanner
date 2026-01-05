import { test as setup } from "@playwright/test"
import { firstSuperuser, firstSuperuserPassword } from "./config.ts"

const authFile = "playwright/.auth/user.json"

setup("authenticate", async ({ page }) => {
  await page.goto("/login")
  await page.getByPlaceholder("your.email@example.com").fill(firstSuperuser)
  await page.getByPlaceholder("Your password").fill(firstSuperuserPassword)
  await page.getByRole("button", { name: "Sign In" }).click()
  await page.waitForURL("/")
  await page.context().storageState({ path: authFile })
})
