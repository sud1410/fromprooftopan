const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");

if (menuButton && menu) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    menu.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    menu.classList.toggle("is-open", !isOpen);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const revealTargets = document.querySelectorAll("main section");

const backToTop = document.querySelector(".footer-top");

if (backToTop) {
  const updateBackToTopVisibility = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 240);
  };

  window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
  updateBackToTopVisibility();
}

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  revealTargets.forEach((target) => {
    target.classList.add("scroll-reveal");
  });
  document.documentElement.classList.add("reveal-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealTargets.forEach((target) => revealObserver.observe(target));
}

const productDialog = document.querySelector("#product-dialog");

if (productDialog) {
  const productImage = productDialog.querySelector(".dialog-image");
  const productCategory = productDialog.querySelector(".dialog-category");
  const productTitle = productDialog.querySelector("#product-dialog-title");
  const productDescription = productDialog.querySelector(".dialog-description");
  const productPrice = productDialog.querySelector(".dialog-price");

  document.querySelectorAll(".quick-view-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const product = button.closest(".menu-product");
      const image = product.querySelector("img");
      productImage.src = image.src;
      productImage.alt = image.alt;
      productCategory.textContent = product.querySelector(".eyebrow").textContent;
      productTitle.textContent = product.querySelector("h3").textContent;
      productDescription.textContent = product.querySelector("div > p:not(.eyebrow)").textContent;
      productPrice.textContent = product.querySelector(".product-price").textContent;
      productDialog.showModal();
    });
  });
}

const lightbox = document.querySelector("#gallery-lightbox");

if (lightbox) {
  const lightboxImage = lightbox.querySelector(".lightbox-image");
  const lightboxCaption = lightbox.querySelector(".lightbox-caption");

  document.querySelectorAll(".lightbox-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      const figure = button.closest("figure");
      const figcaption = figure.querySelector("figcaption");
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = figcaption ? `${image.alt} · ${figcaption.textContent}` : image.alt;
      lightbox.showModal();
    });
  });
}

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => {
    button.closest("dialog").close();
  });
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  }
});

const welcomeNote = document.querySelector("#welcome-note");

if (welcomeNote) {
  const welcomeTrigger = document.querySelector(".floating-instagram");
  const welcomeClose = welcomeNote.querySelector(".welcome-close");
  const closeWelcomeNote = (returnFocus = false) => {
    welcomeNote.hidden = true;
    welcomeTrigger.setAttribute("aria-expanded", "false");
    if (returnFocus) welcomeTrigger.focus();
  };
  const openWelcomeNote = () => {
    welcomeNote.hidden = false;
    welcomeTrigger.setAttribute("aria-expanded", "true");
    welcomeClose.focus();
  };

  welcomeTrigger.addEventListener("click", () => {
    if (welcomeNote.hidden) openWelcomeNote();
    else closeWelcomeNote(true);
  });

  welcomeClose.addEventListener("click", () => {
    closeWelcomeNote(true);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !welcomeNote.hidden) {
      closeWelcomeNote(true);
    }
  });
}

const orderBuilder = document.querySelector("#order-builder");

if (orderBuilder) {
  const orderSummary = orderBuilder.querySelector("#order-summary");
  const emptyMessage = orderBuilder.querySelector("#order-empty");
  const subtotal = orderBuilder.querySelector("#order-subtotal");
  const orderInstagramButton = orderBuilder.querySelector("#order-instagram");
  const orderWhatsAppButton = orderBuilder.querySelector("#order-whatsapp");
  const orderStatus = orderBuilder.querySelector("#order-builder-status");
  const orderStatusMain = orderBuilder.querySelector("#order-status-main");
  const orderStatusInstagram = orderBuilder.querySelector("#order-status-instagram");
  const orderStatusWhatsApp = orderBuilder.querySelector("#order-status-whatsapp");
  const messageFallback = orderBuilder.querySelector("#order-message-fallback");
  const floatingOrderCount = document.querySelector("#menu-order-count");
  const cartToast = document.querySelector("#cart-toast");
  const menuOrderLink = document.querySelector("#menu-order-link");
  const menuOrderArrow = document.querySelector("#menu-order-arrow");
  const selectedItems = new Map();
  let cartToastTimer;
  const formatPrice = (amount) => `₹${amount.toLocaleString("en-IN")}`;

  const updateMenuOrderDirection = () => {
    if (!menuOrderLink || !menuOrderArrow) return;

    const orderTop = orderBuilder.getBoundingClientRect().top;
    const orderIsAboveViewport = orderTop < 0;
    menuOrderArrow.textContent = orderIsAboveViewport ? "↑" : "↓";
    menuOrderLink.setAttribute("aria-label", orderIsAboveViewport
      ? "Scroll up to your order summary"
      : "Scroll down to your order summary");
  };

  window.addEventListener("scroll", updateMenuOrderDirection, { passive: true });
  window.addEventListener("resize", updateMenuOrderDirection);
  updateMenuOrderDirection();

  const showCartToast = () => {
    window.clearTimeout(cartToastTimer);
    cartToast.hidden = false;
    cartToast.classList.remove("is-visible");
    cartToast.textContent = "";
    window.requestAnimationFrame(() => {
      cartToast.textContent = "Added to cart, scroll down to view";
      cartToast.classList.add("is-visible");
    });
    cartToastTimer = window.setTimeout(() => {
      cartToast.classList.remove("is-visible");
      window.setTimeout(() => {
        if (!cartToast.classList.contains("is-visible")) cartToast.hidden = true;
      }, 180);
    }, 2000);
  };

  const createOrderMessage = () => {
    const items = Array.from(selectedItems.values());
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return [
      "Hi! I’d like to enquire about this order:",
      ...items.map((item) => `${item.quantity} × ${item.product} — ${item.size}: ${formatPrice(item.price * item.quantity)}`),
      `Menu subtotal (delivery not included): ${formatPrice(total)}`,
      "Could you please confirm availability and delivery details?",
    ].join("\n");
  };

  const renderOrder = () => {
    orderSummary.replaceChildren();
    const items = Array.from(selectedItems.entries());
    const boxCount = items.reduce((sum, [, item]) => sum + item.quantity, 0);
    const total = items.reduce((sum, [, item]) => sum + item.price * item.quantity, 0);

    items.forEach(([key, item]) => {
      const row = document.createElement("li");
      row.className = "order-summary-item";

      const name = document.createElement("span");
      name.className = "order-summary-name";
      name.textContent = `${item.product} — ${item.size}`;

      const lineTotal = document.createElement("span");
      lineTotal.className = "order-summary-line-total";
      lineTotal.textContent = formatPrice(item.price * item.quantity);

      const controls = document.createElement("div");
      controls.className = "order-summary-controls";

      const decrease = document.createElement("button");
      decrease.className = "order-quantity-button";
      decrease.type = "button";
      decrease.dataset.action = "decrease";
      decrease.dataset.key = key;
      decrease.setAttribute("aria-label", `Remove one ${item.size} of ${item.product}`);
      decrease.textContent = "−";

      const quantity = document.createElement("span");
      quantity.className = "order-quantity";
      quantity.textContent = String(item.quantity);
      quantity.setAttribute("aria-label", `Quantity: ${item.quantity}`);

      const increase = document.createElement("button");
      increase.className = "order-quantity-button";
      increase.type = "button";
      increase.dataset.action = "increase";
      increase.dataset.key = key;
      increase.setAttribute("aria-label", `Add one ${item.size} of ${item.product}`);
      increase.textContent = "+";

      controls.append(decrease, quantity, increase);
      row.append(name, lineTotal, controls);
      orderSummary.append(row);
    });

    emptyMessage.hidden = items.length > 0;
    subtotal.hidden = items.length === 0;
    subtotal.textContent = `Menu subtotal (delivery not included): ${formatPrice(total)}`;
    orderInstagramButton.disabled = items.length === 0;
    orderWhatsAppButton.disabled = items.length === 0;
    orderStatusMain.textContent = items.length
      ? "Choose one way to send your enquiry:"
      : "Add items to begin. Your order will be an enquiry, not a confirmed booking.";
    orderStatusInstagram.hidden = items.length === 0;
    orderStatusWhatsApp.hidden = items.length === 0;
    if (floatingOrderCount) floatingOrderCount.textContent = `Your order · ${boxCount}`;
    messageFallback.hidden = true;
  };

  document.querySelectorAll(".menu-option").forEach((button) => {
    button.addEventListener("click", () => {
      const product = button.closest(".menu-item").querySelector("h3").textContent.trim();
      const size = button.dataset.size;
      const price = Number(button.dataset.price);
      const key = JSON.stringify([product, size]);
      const item = selectedItems.get(key) || { product, size, price, quantity: 0 };
      item.quantity += 1;
      selectedItems.set(key, item);
      renderOrder();
      showCartToast();
    });
  });

  orderSummary.addEventListener("click", (event) => {
    const control = event.target.closest("button[data-action]");
    if (!control) return;

    const item = selectedItems.get(control.dataset.key);
    if (!item) return;
    if (control.dataset.action === "increase") item.quantity += 1;
    else if (control.dataset.action === "decrease") item.quantity -= 1;
    if (item.quantity <= 0) selectedItems.delete(control.dataset.key);
    else selectedItems.set(control.dataset.key, item);

    renderOrder();
    orderStatusMain.textContent = selectedItems.size
      ? "Your selection has been updated. Choose one way to send:" 
      : "Your selection is empty. Choose box sizes above to add items.";
    orderStatusInstagram.hidden = selectedItems.size === 0;
    orderStatusWhatsApp.hidden = selectedItems.size === 0;
  });

  orderInstagramButton.addEventListener("click", async () => {
    if (selectedItems.size === 0) return;

    const message = createOrderMessage();
    const instagramDmUrl = "https://ig.me/m/fromprooftopan";

    orderStatusMain.textContent = "Instagram, 2 steps:";
    orderStatusInstagram.hidden = false;
    orderStatusWhatsApp.hidden = true;
    orderStatusInstagram.textContent = "Step 1: Copy your order. Step 2: Open Instagram, paste it into the chat, then press Send.";

    let copied = false;
    try {
      await navigator.clipboard.writeText(message);
      copied = true;
    } catch (error) {
      messageFallback.hidden = false;
      messageFallback.value = message;
      messageFallback.focus();
      messageFallback.select();
    }

    orderStatusMain.textContent = copied
      ? "Instagram, next:"
      : "Instagram, clipboard unavailable:";
    orderStatusInstagram.hidden = false;
    orderStatusWhatsApp.hidden = true;
    orderStatusInstagram.textContent = copied
      ? "Step 1 is complete: your order is copied. Step 2: Paste it into the chat, then press Send."
      : "The order text is selected below. Copy it, open Instagram, paste it into the chat, then press Send.";

    window.location.assign(instagramDmUrl);
  });

  orderWhatsAppButton.addEventListener("click", () => {
    if (selectedItems.size === 0) return;

    const message = createOrderMessage();
    const whatsappUrl = `https://wa.me/918019285721?text=${encodeURIComponent(message)}`;

    orderStatusMain.textContent = "WhatsApp, next:";
    orderStatusInstagram.hidden = true;
    orderStatusWhatsApp.hidden = false;
    orderStatusWhatsApp.textContent = "Your order is filled in. Review it in WhatsApp, then press Send.";
    window.location.assign(whatsappUrl);
  });
}
