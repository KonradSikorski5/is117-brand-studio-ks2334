import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const addToBag = (page) =>
  page.getByRole("button", { name: "Add to bag", exact: true }).click();
const bagDrawer = (page) => page.getByRole("dialog", { name: "Your bag" });

test("negative: no size or a bad email shows an error and saves nothing (S3)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#mode-note")).toContainText("SQLite");
  const before = await page.locator("#order-count").textContent();
  await addToBag(page);
  await expect(page.locator("#size-error")).toBeVisible();
  await expect(bagDrawer(page)).toBeHidden();
  await page.locator('input[name="size"][value="M"]').check();
  await addToBag(page);
  await expect(bagDrawer(page)).toBeVisible();
  await page.getByLabel("Email (use a fake one)").fill("not-an-email");
  await bagDrawer(page).getByRole("button", { name: "Checkout" }).click();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.getByLabel("Email (use a fake one)")).toBeFocused();
  await expect(page.getByRole("dialog", { name: "Order placed" })).toBeHidden();
  await expect(page.locator("#order-result")).toBeEmpty();
  await expect(page.locator("#order-count")).toHaveText(before);
});

test("Version B: the skip link takes a shopper straight to the sizes (#10)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/b.html");
  const sizes = page.getByRole("group", { name: "Choose a size" });
  await expect(sizes).not.toBeInViewport();
  await page.getByRole("link", { name: /Skip to sizes and checkout/ }).click();
  await expect(sizes).toBeInViewport();
});

test("size guide: opening and closing it keeps the chosen size (S1)", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="L"]').check();
  const guide = page.getByText("Size guide (chest and length)");
  await guide.click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("row", { name: /^L 42–44 30$/ })).toBeVisible();
  await guide.click();
  await expect(page.locator('input[name="size"][value="L"]')).toBeChecked();
  await expect(page.locator("#summary-size")).toHaveText("L");
});

for (const route of ["/", "/b.html"]) {
  test(`positive: M and quantity 2 shows $56.00, then the order saves in SQLite (S2, S3, S4) ${route}`, async ({
    page,
  }) => {
    await page.goto(route);
    await expect(page.locator("#mode-note")).toContainText("SQLite");
    await page.locator('input[name="size"][value="M"]').check();
    await page.getByLabel("Quantity").selectOption("2");
    await expect(page.locator("#summary-size")).toHaveText("M");
    await expect(page.locator("#summary-items")).toHaveText(
      "2 × $28.00 = $56.00",
    );
    await expect(page.locator("#summary-shipping")).toHaveText("$0.00");
    await expect(page.locator("#summary-total")).toHaveText("$56.00");
    await addToBag(page);
    // The bag drawer slides in with the same line and total, and the header count updates.
    const bag = bagDrawer(page);
    await expect(bag).toBeVisible();
    await expect(bag.locator("#cart-size")).toHaveText("M");
    await expect(bag.locator("#cart-total")).toHaveText("$56.00");
    await expect(page.locator("#bag-count")).toHaveText("2");
    await page.getByLabel("Email (use a fake one)").fill("demo@example.test");
    await bag.getByRole("button", { name: "Checkout" }).click();
    await expect(bag).toBeHidden();
    const result = page.locator("#order-result");
    await expect(result).toContainText("Saved in SQLite.");
    await expect(result).toContainText("$56.00");
    const reference = (await result.textContent()).match(/FS-\d{4}-\d{5}/)[0];
    // The order drawer slides in with the same order number and total.
    const drawer = page.getByRole("dialog", { name: "Order placed" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(reference);
    await expect(drawer).toContainText("$56.00");
    await drawer.getByRole("button", { name: "Keep shopping" }).click();
    await expect(drawer).toBeHidden();
    await page.reload();
    await expect(page.locator("#order-history")).toContainText(reference);
    // The bag was cleared after the order.
    await expect(page.locator("#bag-count")).toHaveText("0");
  });
}

test("Apple Pay (demo) needs the fake email and places the same demo order", async ({
  page,
}) => {
  await page.goto("/b.html");
  await expect(page.locator("#mode-note")).toContainText("SQLite");
  await page.locator('input[name="size"][value="L"]').check();
  await addToBag(page);
  const bag = bagDrawer(page);
  const applePay = bag.getByRole("button", { name: "Apple Pay (demo)" });
  await expect(bag).toContainText("Nothing is charged.");
  await applePay.click();
  await expect(page.locator("#email-error")).toBeVisible();
  await page.getByLabel("Email (use a fake one)").fill("demo@example.test");
  await applePay.click();
  const drawer = page.getByRole("dialog", { name: "Order placed" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText("Size L · Qty 1");
  await expect(drawer).toContainText("$28.00");
  const result = page.locator("#order-result");
  await expect(result).toContainText("with Apple Pay (demo)");
  const reference = (await result.textContent()).match(/FS-\d{4}-\d{5}/)[0];
  await page.reload();
  await expect(page.locator("#order-history")).toContainText(reference);
});

test("bag: it survives a reload, − and + change it, and Remove empties it", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="S"]').check();
  await addToBag(page);
  await page.keyboard.press("Escape");
  await expect(bagDrawer(page)).toBeHidden();
  await page.reload();
  await expect(page.locator("#bag-count")).toHaveText("1");
  await page.getByRole("button", { name: /^Bag/ }).click();
  const bag = bagDrawer(page);
  await expect(bag).toBeVisible();
  await bag.getByRole("button", { name: "Add one shirt to the bag" }).click();
  await expect(bag.locator("#cart-total")).toHaveText("$56.00");
  await expect(page.locator("#bag-count")).toHaveText("2");
  await bag.getByRole("button", { name: "Remove" }).click();
  await expect(bag).toContainText("Your bag is empty.");
  await expect(bag.getByRole("button", { name: "Checkout" })).toBeHidden();
  await expect(page.locator("#bag-count")).toHaveText("0");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^Bag/ })).toBeFocused();
});

// Store upgrades (Dec 22): the stepper, the chosen size row, and the FAQ.
test("quantity stepper: + and − update the total and stop at 1 and 5", async ({
  page,
}) => {
  await page.goto("/");
  const more = page.getByRole("button", { name: "One more shirt" });
  const fewer = page.getByRole("button", { name: "One fewer shirt" });
  await expect(fewer).toHaveAttribute("aria-disabled", "true");
  // aria-disabled buttons stay focusable, so force a click to prove it does nothing.
  await fewer.click({ force: true });
  await expect(page.getByLabel("Quantity")).toHaveValue("1");
  await more.click();
  await more.click();
  await expect(page.getByLabel("Quantity")).toHaveValue("3");
  await expect(page.locator("#summary-total")).toHaveText("$84.00");
  await more.click();
  await more.click();
  await expect(page.getByLabel("Quantity")).toHaveValue("5");
  await expect(more).toHaveAttribute("aria-disabled", "true");
  await more.click({ force: true });
  await expect(page.getByLabel("Quantity")).toHaveValue("5");
  await expect(page.locator("#summary-total")).toHaveText("$140.00");
  await page.locator('input[name="size"][value="XL"]').check();
  await expect(page.locator(".size-guide tr.is-chosen th")).toHaveText("XL");
  const faq = page.getByText("Will my order ship?");
  await faq.click();
  await expect(page.getByText(/Demo orders are\s+never shipped/)).toBeVisible();
});

test("phone: the sticky bar shows the live total and jumps to the sizes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/b.html");
  const bar = page.locator("[data-sticky-buy]");
  await expect(bar).toBeVisible();
  await expect(page.locator("#sticky-total")).toHaveText("$28.00");
  await page.getByRole("link", { name: "Choose a size" }).click();
  await expect(
    page.getByRole("group", { name: "Choose a size" }),
  ).toBeInViewport();
  await expect(bar).toBeHidden();
  // On a desktop screen the bar never shows.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bar).toBeHidden();
});

test("keyboard: the skip link reaches main and the size controls work without a mouse", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  // Focus a native radio, then use its real keyboard behavior and the next control.
  await page.locator('input[name="size"][value="S"]').focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[name="size"][value="M"]')).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByText("Size guide (chest and length)")).toBeFocused();
  await expect(page.locator("#summary-size")).toHaveText("M");
});

test("keyboard: a focused size option shows a visible outline (#5)", async ({
  page,
}) => {
  await page.goto("/");
  // Reach the sizes with real keys: the photo credit link comes right before them.
  await page.getByRole("link", { name: "Zizi zi on Unsplash" }).focus();
  await page.keyboard.press("Tab");
  for (const size of ["S", "M"]) {
    const radio = page.locator(`input[name="size"][value="${size}"]`);
    await expect(radio).toBeFocused();
    const outline = await radio.evaluate((input) => {
      const style = getComputedStyle(input.nextElementSibling);
      return {
        style: style.outlineStyle,
        width: parseFloat(style.outlineWidth),
      };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThanOrEqual(2);
    await page.keyboard.press("ArrowRight");
  }
});

for (const route of ["/", "/b.html", "/styleguide.html", "/studio.html"]) {
  test(`page integrity and automated accessibility: ${route}`, async ({
    page,
  }) => {
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("response", (response) => {
      if (
        response.url().startsWith("http://127.0.0.1:5174") &&
        response.status() >= 400
      ) {
        failures.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const brokenImages = await page
      .locator("img")
      .evaluateAll((images) =>
        images
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.src),
      );
    expect(brokenImages).toEqual([]);
    const links = await page
      .locator("a[href]")
      .evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")),
      );
    for (const href of links) {
      if (href.startsWith("#")) {
        expect(
          await page.locator(`[id="${href.slice(1)}"]`).count(),
          href,
        ).toBeGreaterThan(0);
      } else if (!/^(https?:|mailto:)/.test(href)) {
        const response = await page.request.get(new URL(href, page.url()).href);
        expect(response.ok(), href).toBeTruthy();
      }
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    // On the store pages, scan again with the bag drawer open.
    if (route === "/" || route === "/b.html") {
      await page.locator('input[name="size"][value="M"]').check();
      await addToBag(page);
      await expect(bagDrawer(page)).toBeVisible();
      const withBag = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(withBag.violations).toEqual([]);
    }
    expect(failures).toEqual([]);
  });

  test(`narrow screen: readable page without horizontal overflow ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
    await expect(page.getByRole("main")).toBeVisible();
  });
}

test("the email popup stays away once a shopper starts an order", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("radio", { name: "M" }).check({ force: true });
  await page.clock.runFor(11000);
  await expect(page.locator("#signup-popup")).not.toBeVisible();
});

test("header: Orders and Bag never overlap at phone, tablet, or laptop width", async ({
  page,
}) => {
  for (const width of [375, 723, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/b.html"]) {
      await page.goto(path);
      const orders = await page
        .locator("a.bag-link[href='#orders']")
        .boundingBox();
      const bag = await page.locator("#bag-button").boundingBox();
      const overlap =
        orders.x < bag.x + bag.width &&
        bag.x < orders.x + orders.width &&
        orders.y < bag.y + bag.height &&
        bag.y < orders.y + orders.height;
      expect(overlap, `${path} at ${width}px`).toBe(false);
    }
  }
});
