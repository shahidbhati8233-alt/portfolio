(function () {
  "use strict";

  const config = window.PORTFOLIO_CONFIG;
  if (!config) {
    console.error("Portfolio configuration is missing. Check js/config.js.");
    return;
  }

  const root = document.documentElement;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileMenu = document.querySelector(".nav-shell");
  const menuToggle = document.querySelector(".menu-toggle");
  const projectGrid = document.getElementById("projects-grid");
  const projectModal = document.getElementById("project-modal");
  const resumeModal = document.getElementById("resume-modal");
  let revealObserver = null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function observeRevealElement(element) {
    const siblings = element.parentElement
      ? Array.from(element.parentElement.children).filter(function (sibling) {
        return sibling.classList.contains("reveal");
      })
      : [];
    const siblingIndex = Math.max(siblings.indexOf(element), 0);
    element.style.setProperty("--reveal-delay", Math.min(siblingIndex, 4) * 80 + "ms");

    if (prefersReducedMotion || !revealObserver) {
      element.classList.add("is-visible");
      return;
    }
    revealObserver.observe(element);
  }

  function isPlaceholder(value) {
    return !value || /YOUR_|XXXXXXXX|example\.com/i.test(value);
  }

  function validWebUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) {
      console.warn("Ignoring an invalid project URL.", error);
      return "";
    }
  }

  function validEmail(value) {
    return typeof value === "string" && !isPlaceholder(value) && emailPattern.test(value);
  }

  function validWhatsApp(value) {
    return typeof value === "string" && !isPlaceholder(value) && value.replace(/\D/g, "").length >= 8;
  }

  function setExternalLink(link, url) {
    if (!link) return;
    const safeUrl = validWebUrl(url);
    if (!safeUrl) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-unavailable");
      link.addEventListener("click", function (event) {
        event.preventDefault();
      });
      return;
    }
    link.href = safeUrl;
    link.removeAttribute("aria-disabled");
    link.classList.remove("is-unavailable");
  }

  function configurePersonalDetails() {
    document.querySelectorAll("[data-name]").forEach(function (element) {
      element.textContent = config.name || "Your Name";
    });
    document.querySelectorAll("[data-title]").forEach(function (element) {
      element.textContent = config.title || "Your Professional Title";
    });
    document.querySelectorAll("[data-location]").forEach(function (element) {
      element.textContent = config.location || "Location not set";
    });
    document.querySelectorAll("[data-about]").forEach(function (element) {
      element.textContent = config.about || "Add an about section in js/config.js.";
    });
    document.title = (config.name || "Your Name") + " — " + (config.title || "Portfolio");
    const socialTitle = document.querySelector('meta[property="og:title"]');
    if (socialTitle) socialTitle.content = document.title;
    document.querySelectorAll("[data-availability]").forEach(function (element) {
      element.textContent = config.availability || "Availability not set";
    });
    const email = validEmail(config.email) ? config.email : "";
    document.querySelectorAll("[data-email-display]").forEach(function (element) {
      element.textContent = email || "Add email in js/config.js";
    });
    document.querySelectorAll("[data-email-link]").forEach(function (link) {
      if (email) {
        link.href = "mailto:" + email;
        link.removeAttribute("aria-disabled");
        link.classList.remove("is-unavailable");
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.classList.add("is-unavailable");
        link.addEventListener("click", function (event) {
          event.preventDefault();
        });
      }
    });

    const phone = validWhatsApp(config.whatsapp) ? config.whatsapp.replace(/\D/g, "") : "";
    document.querySelectorAll("[data-whatsapp-display]").forEach(function (element) {
      element.textContent = phone ? "+" + phone : "Add number in js/config.js";
    });
    document.querySelectorAll("[data-whatsapp-link]").forEach(function (link) {
      if (phone) {
        link.href = "https://wa.me/" + phone;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.removeAttribute("aria-disabled");
        link.classList.remove("is-unavailable");
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.classList.add("is-unavailable");
        link.addEventListener("click", function (event) {
          event.preventDefault();
        });
      }
    });

    document.querySelectorAll("[data-social]").forEach(function (link) {
      const social = link.getAttribute("data-social");
      const url = config[social];
      setExternalLink(link, url);
      const label = link.querySelector("[data-social-label]");
      if (label && validWebUrl(url)) {
        const parsed = new URL(validWebUrl(url));
        label.textContent = (parsed.hostname + parsed.pathname).replace(/\/$/, "");
      }
    });

  }

  function setTheme(theme) {
    const selected = theme === "light" ? "light" : "dark";
    root.dataset.theme = selected;
    const themeButton = document.querySelector(".theme-toggle");
    if (themeButton) {
      const nextTheme = selected === "dark" ? "light" : "dark";
      themeButton.setAttribute("aria-label", "Switch to " + nextTheme + " mode");
      themeButton.title = "Switch to " + nextTheme + " mode";
    }
    try {
      localStorage.setItem("sk-theme", selected);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  }

  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    const currentTheme = root.dataset.theme === "light" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", "Switch to " + (currentTheme === "dark" ? "light" : "dark") + " mode");
    themeToggle.title = "Switch to " + (currentTheme === "dark" ? "light" : "dark") + " mode";
  }

  function makeArrowIcon() {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", "icon icon-arrow");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M5 12h14M13 6l6 6-6 6");
    icon.appendChild(path);
    return icon;
  }

  function makePlaceholder(project) {
    const wrapper = document.createElement("div");
    wrapper.className = "preview-placeholder project-cover";
    wrapper.dataset.projectId = project.id || "";
    const projectNumber = project.category && project.category.match(/PROJECT\s+(\d+)/i);
    wrapper.dataset.coverNumber = projectNumber ? projectNumber[1] : "";
    wrapper.setAttribute("role", "img");
    wrapper.setAttribute("aria-label", "Cover artwork for " + project.title);
    const kicker = document.createElement("small");
    kicker.className = "project-cover-kicker";
    kicker.textContent = projectNumber ? "PROJECT / " + projectNumber[1] : "PROJECT COVER";
    const title = document.createElement("strong");
    title.className = "project-cover-title";
    title.textContent = project.title;
    const category = document.createElement("small");
    category.className = "project-cover-category";
    category.textContent = (project.category || "PROJECT").replace(/^PROJECT\s+\d+\s*\/\s*/i, "");
    wrapper.append(kicker, title, category);
    return wrapper;
  }

  function makeProjectPreview(project, className) {
    const preview = document.createElement("div");
    preview.className = className;
    if (project.image) {
      const image = document.createElement("img");
      image.src = project.image;
      image.alt = project.imageAlt || project.title + " screenshot";
      image.loading = "lazy";
      image.decoding = "async";
      const projectNumber = project.category && project.category.match(/PROJECT\s+(\d+)/i);
      image.addEventListener("error", function () {
        const number = preview.querySelector(".project-preview-number");
        if (number) number.remove();
        image.replaceWith(makePlaceholder(project));
        console.warn("Project screenshot could not be loaded for " + project.title + ":", project.image);
      }, { once: true });
      preview.appendChild(image);
      if (projectNumber && className === "project-preview") {
        const number = document.createElement("span");
        number.className = "project-preview-number";
        number.textContent = projectNumber[1];
        number.setAttribute("aria-hidden", "true");
        preview.appendChild(number);
      }
    } else {
      preview.appendChild(makePlaceholder(project));
    }
    return preview;
  }

  function renderProfilePhoto() {
    const frame = document.querySelector("[data-profile-photo]");
    if (!frame) return;

    const placeholder = frame.querySelector("[data-profile-placeholder]");
    const initials = frame.querySelector("[data-initials]");
    const name = typeof config.name === "string" ? config.name.trim() : "";
    const nameInitials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join("");
    if (initials) initials.textContent = nameInitials || "ME";

    const imageSource = typeof config.profileImage === "string" ? config.profileImage.trim() : "";
    if (!imageSource || !placeholder) return;

    const image = document.createElement("img");
    image.alt = "Portrait of " + (name || "the portfolio owner");
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("load", function () {
      image.classList.add("is-loaded");
      placeholder.hidden = true;
      frame.removeAttribute("role");
      frame.removeAttribute("aria-label");
    }, { once: true });
    image.addEventListener("error", function () {
      console.warn("Profile photo could not be loaded:", imageSource);
    }, { once: true });
    frame.appendChild(image);
    image.src = imageSource;
  }

  function renderHeroFeature() {
    const feature = document.querySelector("[data-hero-feature]");
    const imageContainer = document.querySelector("[data-feature-image]");
    if (!feature || !imageContainer) return;

    const projectImageIndex = Array.isArray(config.projects)
      ? config.projects.findIndex(function (project) { return project && project.image; })
      : -1;
    const projectIndex = projectImageIndex >= 0
      ? projectImageIndex
      : Array.isArray(config.projects)
        ? config.projects.findIndex(function (project) { return project && project.id === "studyhub"; })
        : -1;
    const project = projectIndex >= 0 ? config.projects[projectIndex] : null;
    const featureDetails = project || {
      id: "featured",
      title: "Featured work",
      category: "FEATURED PROJECT",
      description: "Add a project screenshot in js/config.js.",
      imageAlt: "No featured project screenshot has been supplied."
    };

    const label = document.querySelector("[data-feature-label]");
    const kicker = document.querySelector("[data-feature-kicker]");
    const title = document.querySelector("[data-feature-title]");
    const description = document.querySelector("[data-feature-description]");
    const index = document.querySelector("[data-feature-index]");
    const footer = document.querySelector("[data-feature-footer]");
    if (label) label.textContent = "SELECTED WORK / " + String(Math.max(projectIndex + 1, 1)).padStart(2, "0");
    if (kicker) kicker.textContent = featureDetails.category || "FEATURED PROJECT";
    if (title) title.textContent = featureDetails.title;
    if (description) {
      const copy = featureDetails.description || "";
      description.textContent = copy.length > 120 ? copy.slice(0, 117).trimEnd() + "..." : copy;
    }
    if (index) {
      const projectCount = Array.isArray(config.projects) ? config.projects.length : 0;
      index.textContent = String(Math.max(projectIndex + 1, 1)).padStart(2, "0") + " / " + String(projectCount).padStart(2, "0");
    }
    if (footer) footer.textContent = "FEATURED PROJECT";

    if (!project || !project.image) {
      imageContainer.replaceChildren(makePlaceholder(featureDetails));
      return;
    }

    const image = document.createElement("img");
    image.src = project.image;
    image.alt = featureDetails.imageAlt || featureDetails.title + " project preview";
    image.decoding = "async";
    image.fetchPriority = "high";
    image.addEventListener("error", function () {
      image.replaceWith(makePlaceholder(featureDetails));
      console.warn("Featured image could not be loaded:", project.image);
    }, { once: true });
    imageContainer.replaceChildren(image);
  }

  function openProject(project) {
    if (!projectModal) return;
    const category = project.category || "PROJECT DETAILS";
    document.getElementById("project-modal-category").textContent = project.status
      ? category + " / " + project.status.toUpperCase()
      : category;
    document.getElementById("project-modal-title").textContent = project.title;
    document.getElementById("project-modal-description").textContent = project.description || "";
    const imageContainer = document.getElementById("project-modal-image");
    imageContainer.replaceChildren(makeProjectPreview(project, "modal-project-preview"));
    const technologies = document.getElementById("project-modal-tech");
    technologies.replaceChildren();
    (Array.isArray(project.tech) ? project.tech : []).forEach(function (technology) {
      const badge = document.createElement("span");
      badge.textContent = technology;
      technologies.appendChild(badge);
    });
    const github = document.getElementById("project-modal-github");
    const demo = document.getElementById("project-modal-demo");
    const safeGithub = validWebUrl(project.github);
    const safeDemo = validWebUrl(project.demo);
    github.hidden = !safeGithub;
    demo.hidden = !safeDemo;
    if (safeGithub) github.href = safeGithub;
    else github.removeAttribute("href");
    if (safeDemo) demo.href = safeDemo;
    else demo.removeAttribute("href");
    document.getElementById("project-modal-link-note").textContent = safeGithub || safeDemo
      ? ""
      : "Add repository or live-demo URLs in js/config.js to enable project links.";
    projectModal.showModal();
  }

  function renderProjects() {
    if (!projectGrid) return;
    if (!Array.isArray(config.projects)) {
      console.error("The projects setting in js/config.js must be an array.");
      return;
    }
    projectGrid.replaceChildren();
    config.projects.forEach(function (project) {
      if (!project || !project.title) {
        console.warn("Skipping a project with no title in js/config.js.");
        return;
      }
      const card = document.createElement("article");
      card.className = "project-card card reveal";

      const openButton = document.createElement("button");
      openButton.className = "project-open";
      openButton.type = "button";
      openButton.setAttribute("aria-label", "View details for " + project.title);
      openButton.appendChild(makeProjectPreview(project, "project-preview"));
      const content = document.createElement("div");
      content.className = "project-content";

      const meta = document.createElement("div");
      meta.className = "project-meta";
      const category = document.createElement("p");
      category.className = "project-category";
      category.textContent = project.category || "FEATURED PROJECT";
      meta.appendChild(category);
      if (project.status) {
        const status = document.createElement("span");
        status.className = "project-status";
        status.textContent = project.status;
        meta.appendChild(status);
      }
      const title = document.createElement("h3");
      title.className = "project-title";
      title.textContent = project.title;
      const description = document.createElement("p");
      description.className = "project-description";
      description.textContent = project.description || "";
      const badges = document.createElement("div");
      badges.className = "tag-list";
      (Array.isArray(project.tech) ? project.tech : []).forEach(function (technology) {
        const badge = document.createElement("span");
        badge.textContent = technology;
        badges.appendChild(badge);
      });
      content.append(meta, title, description, badges);
      openButton.addEventListener("click", function () {
        openProject(project);
      });

      const actions = document.createElement("div");
      actions.className = "project-actions";
      const projectUrl = validWebUrl(project.demo) || validWebUrl(project.github);
      const details = document.createElement(projectUrl ? "a" : "button");
      details.className = "project-details-link";
      details.append(document.createTextNode("View Project"), makeArrowIcon());
      if (projectUrl) {
        details.href = projectUrl;
        details.target = "_blank";
        details.rel = "noopener noreferrer";
        details.setAttribute("aria-label", "Open " + project.title + " in a new tab");
      } else {
        details.type = "button";
        details.setAttribute("aria-label", "View project details for " + project.title);
        details.addEventListener("click", function () {
          openProject(project);
        });
      }
      actions.appendChild(details);
      content.appendChild(actions);
      card.append(openButton, content);
      projectGrid.appendChild(card);
      observeRevealElement(card);
    });
  }

  document.querySelectorAll("[data-open-resume]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (resumeModal) resumeModal.showModal();
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      const dialog = button.closest("dialog");
      if (dialog) dialog.close();
    });
  });

  [projectModal, resumeModal].forEach(function (dialog) {
    if (!dialog) return;
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });

  function closeMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const isOpen = mobileMenu.classList.toggle("menu-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });
    document.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (projectModal && projectModal.open) projectModal.close();
        if (resumeModal && resumeModal.open) resumeModal.close();
        closeMobileMenu();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) closeMobileMenu();
    });
  }

  const navigationLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = navigationLinks.map(function (link) {
    return document.getElementById(link.getAttribute("href").slice(1));
  }).filter(Boolean);

  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach(function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (section) {
      activeObserver.observe(section);
    });

    if (!prefersReducedMotion) {
      revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -48px 0px", threshold: 0.1 });
    }
    document.querySelectorAll(".reveal").forEach(observeRevealElement);
  } else {
    document.querySelectorAll(".reveal").forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      backToTop.classList.toggle("is-visible", window.scrollY > 560);
    }, { passive: true });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const feedback = document.getElementById("form-feedback");
    const preparedArea = document.getElementById("prepared-email");
    const preparedMessage = document.getElementById("prepared-message");
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const formData = new FormData(contactForm);
      const senderName = String(formData.get("name") || "").trim();
      const senderEmail = String(formData.get("email") || "").trim();
      const projectType = String(formData.get("projectType") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const emailBody = [
        "Hello " + (config.name || "there") + ",",
        "",
        "You have a new portfolio inquiry.",
        "",
        "Name: " + senderName,
        "Email: " + senderEmail,
        "Project type: " + projectType,
        "",
        "Message:",
        message
      ].join("\n");
      const subject = "Portfolio inquiry: " + projectType;

      if (feedback) feedback.textContent = "";
      if (preparedArea) preparedArea.hidden = true;

      if (validEmail(config.contactRecipient)) {
        if (feedback) feedback.textContent = "Opening a draft in your email app. No message is sent by this website.";
        window.location.href = "mailto:" + encodeURIComponent(config.contactRecipient) +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(emailBody);
      } else {
        if (preparedMessage) preparedMessage.value = "Subject: " + subject + "\n\n" + emailBody;
        if (preparedArea) preparedArea.hidden = false;
        if (feedback) feedback.textContent = "The recipient email is not configured. Copy the prepared inquiry below; no message has been sent.";
      }
    });

    const copyButton = document.querySelector("[data-copy-message]");
    if (copyButton && preparedMessage) {
      copyButton.addEventListener("click", async function () {
        try {
          await navigator.clipboard.writeText(preparedMessage.value);
          if (feedback) feedback.textContent = "Message copied. Paste it into your email or messaging app.";
        } catch (error) {
          console.warn("Clipboard access was unavailable.", error);
          preparedMessage.focus();
          preparedMessage.select();
          const copied = document.execCommand("copy");
          if (feedback) {
            feedback.textContent = copied
              ? "Message copied. Paste it into your email or messaging app."
              : "Select the prepared text and copy it manually.";
          }
        }
      });
    }
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  configurePersonalDetails();
  renderProfilePhoto();
  renderProjects();
  renderHeroFeature();
})();
