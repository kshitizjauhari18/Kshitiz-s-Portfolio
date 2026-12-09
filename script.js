// Keep project details together so new projects can be added as entries here.
const projects = [
  {
    title: "ARGUS — Cybercrime Intelligence Prototype",
    status: "Team prototype · Team of 6",
    description:
      "A team prototype exploring cybercrime complaint analysis and possible cash-withdrawal location assessment.",
    contribution:
      "I worked on the Node.js backend and contributed to database planning and setup. The team used mock data while developing the risk-scoring features.",
    image: "assets/argus-preview.png",
    imageAlt: "ARGUS security intelligence dashboard prototype populated with mock data",
    imageCaption: "Prototype preview · mock data",
    technologies: ["JavaScript", "Node.js", "Express.js", "MongoDB"],
    links: [
      {
        label: "View source on GitHub",
        href: "https://github.com/kshitizjauhari18/SIH-PROJECT-ARGUS-",
      },
      {
        label: "View live prototype",
        href: "https://sih-project-tau-woad.vercel.app/#dashboard",
      },
    ],
  },
];

const projectList = document.querySelector("#project-list");

function createProjectCard(project, index) {
  const card = document.createElement("article");
  card.className = "project-card";

  const number = document.createElement("p");
  number.className = "project-number";
  number.textContent = `Project ${String(index + 1).padStart(2, "0")}`;

  const status = document.createElement("p");
  status.className = "project-status";
  status.textContent = project.status || "Project";

  const title = document.createElement("h3");
  title.textContent = project.title;

  const description = document.createElement("p");
  description.textContent = project.description || "Project details coming soon.";

  const preview = document.createElement("figure");
  preview.className = "project-preview";
  if (project.image) {
    const previewImage = document.createElement("img");
    previewImage.src = project.image;
    previewImage.alt = project.imageAlt || `${project.title} preview`;
    previewImage.loading = "lazy";
    previewImage.decoding = "async";
    preview.append(previewImage);
    if (project.imageCaption) {
      const previewCaption = document.createElement("figcaption");
      previewCaption.textContent = project.imageCaption;
      preview.append(previewCaption);
    }
  }

  const contribution = document.createElement("p");
  contribution.textContent = project.contribution || "";

  const techList = document.createElement("ul");
  techList.className = "technology-list";
  (project.technologies || []).forEach((technology) => {
    const item = document.createElement("li");
    item.textContent = technology;
    techList.append(item);
  });

  const links = document.createElement("div");
  links.className = "project-links";
  (project.links || []).forEach((projectLink) => {
    if (!projectLink?.href || !projectLink.label) return;
    let destination;
    try {
      destination = new URL(projectLink.href, window.location.href);
    } catch {
      return;
    }
    if (!["http:", "https:"].includes(destination.protocol)) return;
    const link = document.createElement("a");
    link.href = destination.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = projectLink.label;
    links.append(link);
  });

  card.append(number, status, title, description);
  if (preview.childElementCount) card.append(preview);
  if (contribution.textContent) card.append(contribution);
  if (techList.childElementCount) card.append(techList);
  if (links.childElementCount) card.append(links);
  return card;
}

if (projectList) {
  projects.forEach((project, index) => {
    projectList.append(createProjectCard(project, index));
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealItems = document.querySelectorAll("main > section:not(#home), .project-card, .log-entry, footer");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item, index) => {
    item.classList.add("reveal-item");
    item.style.setProperty("--reveal-delay", `${Math.min(index * 80, 320)}ms`);
    revealObserver.observe(item);
  });
}

const sectionLinks = [...document.querySelectorAll('.site-header nav a[href^="#"]')];
if (sectionLinks.length && "IntersectionObserver" in window) {
  const linkedSections = sectionLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter(({ section }) => section);

  const activeSectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      linkedSections.forEach(({ link, section }) => {
        if (section === entry.target) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-22% 0px -65% 0px", threshold: 0 });

  linkedSections.forEach(({ section }) => activeSectionObserver.observe(section));
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = new Date().getFullYear();

const pointerGlowEnabled = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (pointerGlowEnabled && !reduceMotion) {
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  document.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--pointer-x", `${pointerX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${pointerY}px`);
      document.documentElement.classList.add("has-pointer-glow");
      pointerFrame = 0;
    });
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    document.documentElement.classList.remove("has-pointer-glow");
  });
}
