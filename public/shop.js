"use strict";

// Shared by Version A (index.html) and Version B (b.html).
(() => {
  const form = document.querySelector("#order-form");
  if (!form) return;

  const PRICE_CENTS = 2800;
  const SHIPPING_CENTS = 0;
  const STORAGE_KEY = "full-shift-demo-orders";
  const sizes = ["S", "M", "L", "XL"];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const sizeError = document.querySelector("#size-error");
  const emailInput = document.querySelector("#email");
  const emailError = document.querySelector("#email-error");
  const quantityInput = document.querySelector("#quantity");
  const submitButton = form.querySelector('button[type="submit"]');
  const result = document.querySelector("#order-result");
  const history = document.querySelector("#order-history");
  const orderCount = document.querySelector("#order-count");
  const modeNote = document.querySelector("#mode-note");

  // "sqlite" when the local server answers, otherwise "browser" (GitHub Pages).
  let mode = "browser";

  const money = (cents) => `$${(cents / 100).toFixed(2)}`;
  const selectedSize = () =>
    form.querySelector('input[name="size"]:checked')?.value;

  const updateSummary = () => {
    const quantity = Number(quantityInput.value);
    const items = PRICE_CENTS * quantity;
    document.querySelector("#summary-size").textContent =
      selectedSize() ?? "Not chosen";
    document.querySelector("#summary-items").textContent =
      `${quantity} × ${money(PRICE_CENTS)} = ${money(items)}`;
    document.querySelector("#summary-shipping").textContent =
      money(SHIPPING_CENTS);
    document.querySelector("#summary-total").textContent = money(
      items + SHIPPING_CENTS,
    );

    // Sticky phone bar: same total as the summary, and its button text says what to do next.
    const stickyTotal = document.querySelector("#sticky-total");
    if (stickyTotal) stickyTotal.textContent = money(items + SHIPPING_CENTS);
    const stickyLink = document.querySelector("#sticky-link");
    if (stickyLink) {
      stickyLink.textContent = selectedSize()
        ? "Review order"
        : "Choose a size";
    }

    // Size guide: highlight the table row for the size the shopper picked.
    document.querySelectorAll(".size-guide tbody tr").forEach((row) => {
      row.classList.toggle(
        "is-chosen",
        row.querySelector("th").textContent === selectedSize(),
      );
    });

    // Quantity stepper: grey out − at 1 and + at 5 (aria-disabled keeps focus on the button).
    form.querySelectorAll(".qty-button").forEach((button) => {
      const atLimit =
        Number(button.dataset.step) < 0 ? quantity <= 1 : quantity >= 5;
      button.setAttribute("aria-disabled", String(atLimit));
    });
  };

  // Quantity stepper: − and + move the quantity menu by one, staying between 1 and 5.
  form.querySelectorAll(".qty-button").forEach((button) => {
    button.addEventListener("click", () => {
      const next = Number(quantityInput.value) + Number(button.dataset.step);
      if (next < 1 || next > 5) return;
      quantityInput.value = String(next);
      // Fire the same "change" event a shopper's own pick would, so the total updates.
      quantityInput.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  const readBrowserOrders = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
      return [];
    }
  };

  const renderHistory = (orders) => {
    orderCount.textContent = String(orders.length);
    history.replaceChildren(
      ...orders.map((order) => {
        const item = document.createElement("li");
        item.textContent = `${order.reference} · Size ${order.size} · ${order.quantity} × white T-shirt · ${money(order.total_cents)}`;
        return item;
      }),
    );
  };

  const loadHistory = async () => {
    if (mode === "sqlite") {
      const response = await fetch("api/orders");
      renderHistory((await response.json()).orders);
    } else {
      renderHistory(readBrowserOrders());
    }
  };

  const saveOrder = async (order) => {
    if (mode === "sqlite") {
      const response = await fetch("api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "The server said no.");
      return body;
    }
    const saved = {
      reference: `FS-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
      size: order.size,
      quantity: order.quantity,
      total_cents: PRICE_CENTS * order.quantity + SHIPPING_CENTS,
    };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([saved, ...readBrowserOrders()].slice(0, 20)),
    );
    return saved;
  };

  const showErrors = (size, email) => {
    sizeError.hidden = Boolean(size);
    form.querySelectorAll('input[name="size"]').forEach((input) => {
      if (size) input.removeAttribute("aria-invalid");
      else input.setAttribute("aria-invalid", "true");
    });
    const emailOk = emailPattern.test(email);
    emailError.hidden = emailOk;
    if (emailOk) emailInput.removeAttribute("aria-invalid");
    else emailInput.setAttribute("aria-invalid", "true");
    if (!size) form.querySelector('input[name="size"]').focus();
    else if (!emailOk) emailInput.focus();
    return Boolean(size) && emailOk;
  };

  // Side drawer that slides in from the right after an order, like a real store's cart.
  const drawer = document.querySelector("#order-drawer");
  const openDrawer = (saved) => {
    if (!drawer) return;
    document.querySelector("#drawer-details").textContent =
      `Size ${saved.size} · Qty ${saved.quantity}`;
    document.querySelector("#drawer-reference").textContent = saved.reference;
    document.querySelector("#drawer-total").textContent = money(
      saved.total_cents,
    );
    drawer.showModal();
  };
  drawer?.querySelectorAll("[data-drawer-close]").forEach((control) => {
    control.addEventListener("click", () => drawer.close());
  });
  drawer?.addEventListener("click", (event) => {
    // A click on the dark backdrop (outside the panel) closes the drawer.
    if (event.target === drawer) drawer.close();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const size = selectedSize();
    const email = emailInput.value.trim();
    if (!showErrors(size, email) || !sizes.includes(size)) {
      result.textContent = "";
      return;
    }
    const order = { size, quantity: Number(quantityInput.value), email };
    submitButton.disabled = true;
    result.textContent = "Saving your demo order…";
    try {
      const saved = await saveOrder(order);
      result.textContent = `Demo order ${saved.reference} placed: size ${saved.size}, ${saved.quantity} × white T-shirt, total ${money(saved.total_cents)}. ${mode === "sqlite" ? "Saved in SQLite." : "Saved in this browser."}`;
      await loadHistory();
      openDrawer(saved);
    } catch (error) {
      result.textContent = `Your order was not saved: ${error.message}`;
    } finally {
      submitButton.disabled = false;
    }
  });

  form.addEventListener("change", () => {
    if (selectedSize()) {
      sizeError.hidden = true;
      form.querySelectorAll('input[name="size"]').forEach((input) => {
        input.removeAttribute("aria-invalid");
      });
    }
    updateSummary();
  });

  updateSummary();
  fetch("api/health")
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null)
    .then((health) => {
      mode = health?.mode === "sqlite" ? "sqlite" : "browser";
      modeNote.textContent =
        mode === "sqlite"
          ? "Local server mode: orders are saved in a SQLite database."
          : "Preview mode: orders are saved in this browser only (no database on GitHub Pages).";
      return loadHistory();
    });
})();

// Sticky phone bar: show it only while the order form is scrolled off screen.
(() => {
  const bar = document.querySelector("[data-sticky-buy]");
  const form = document.querySelector("#order-form");
  if (!bar || !form || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([entry]) => {
    bar.hidden = entry.isIntersecting;
  }).observe(form);
})();

// Product gallery: switch between the photo on a person and the flat shirt.
(() => {
  const photo = document.querySelector("#product-photo");
  const thumbs = document.querySelectorAll(".gallery-thumb");
  if (!photo || !thumbs.length) return;
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      photo.src = thumb.dataset.src;
      photo.alt = thumb.dataset.alt;
      photo.classList.toggle("is-photo", thumb.dataset.src.endsWith(".jpg"));
      thumbs.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === thumb)),
      );
    });
  });
})();

// Email list sign-up (footer form and popup). Class demo: the email is kept
// in this browser only and is never sent anywhere.
(() => {
  const LIST_KEY = "full-shift-demo-list";
  const SEEN_KEY = "full-shift-popup-seen";
  const POPUP_DELAY_MS = 10000;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const popup = document.querySelector("#signup-popup");

  const markSeen = () => localStorage.setItem(SEEN_KEY, "yes");
  const closePopup = () => {
    if (popup?.open) popup.close();
    markSeen();
  };

  document.querySelectorAll("form[data-signup]").forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const message = form.querySelector(".signup-message");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (!emailPattern.test(email)) {
        input.setAttribute("aria-invalid", "true");
        message.textContent = "Enter an email like you@example.test.";
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      let list;
      try {
        list = JSON.parse(localStorage.getItem(LIST_KEY)) ?? [];
      } catch {
        list = [];
      }
      if (!list.includes(email)) list.push(email);
      localStorage.setItem(LIST_KEY, JSON.stringify(list));
      message.textContent = `You're on the demo list as ${email}. Nothing was sent.`;
      form.reset();
      markSeen();
      if (popup?.open && popup.contains(form)) {
        setTimeout(closePopup, 2500);
      }
    });
  });

  if (!popup || localStorage.getItem(SEEN_KEY)) return;
  popup
    .querySelectorAll("[data-close]")
    .forEach((button) => button.addEventListener("click", closePopup));
  popup.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopup();
  });
  // Shown once per browser, 10 seconds after the page opens, in the corner so
  // it never covers the size picker or the order button.
  // Once a shopper starts an order (picks a size or clicks into the form),
  // the popup stays away so it can never cover the checkout button.
  let startedOrder = false;
  const orderForm = document.querySelector("#order-form");
  orderForm?.addEventListener("change", () => {
    startedOrder = true;
  });
  orderForm?.addEventListener("focusin", () => {
    startedOrder = true;
  });

  setTimeout(() => {
    if (!startedOrder && !localStorage.getItem(SEEN_KEY)) popup.show();
  }, POPUP_DELAY_MS);
})();
