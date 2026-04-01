type Job = {
  id: number;
  title: string;
  company: string;
  salary: string;
  location: string;
  role: string;
  logoText: string;
  logoColor: string;
};

const STORAGE_KEY = "savedJobIds";

const jobs: Job[] = [
  { id: 1, title: "Frontend Developer", company: "PixelForge", salary: "6-8 LPA", location: "Chennai", role: "Frontend", logoText: "PF", logoColor: "#0ea5e9" },
  { id: 2, title: "Backend Developer", company: "CodeNest", salary: "7-10 LPA", location: "Bengaluru", role: "Backend", logoText: "CN", logoColor: "#14b8a6" },
  { id: 3, title: "Full Stack Engineer", company: "TechVista", salary: "9-12 LPA", location: "Hyderabad", role: "Full Stack", logoText: "TV", logoColor: "#6366f1" },
  { id: 4, title: "UI/UX Designer", company: "DesignDock", salary: "5-7 LPA", location: "Coimbatore", role: "Designer", logoText: "DD", logoColor: "#f59e0b" },
  { id: 5, title: "DevOps Engineer", company: "CloudArc", salary: "10-14 LPA", location: "Pune", role: "DevOps", logoText: "CA", logoColor: "#10b981" },
  { id: 6, title: "QA Engineer", company: "BugBase", salary: "4-6 LPA", location: "Chennai", role: "Testing", logoText: "BB", logoColor: "#ef4444" },
  { id: 7, title: "Data Analyst", company: "InsightLoop", salary: "5-8 LPA", location: "Mumbai", role: "Data", logoText: "IL", logoColor: "#0284c7" },
  { id: 8, title: "Product Manager", company: "NorthGrid", salary: "12-18 LPA", location: "Bengaluru", role: "Product", logoText: "NG", logoColor: "#7c3aed" },
  { id: 9, title: "Mobile Developer", company: "AppHive", salary: "8-12 LPA", location: "Hyderabad", role: "Mobile", logoText: "AH", logoColor: "#db2777" },
  { id: 10, title: "Security Engineer", company: "ShieldNet", salary: "11-16 LPA", location: "Noida", role: "Security", logoText: "SN", logoColor: "#b91c1c" },
  { id: 11, title: "Cloud Engineer", company: "OrbitStack", salary: "9-14 LPA", location: "Pune", role: "Cloud", logoText: "OS", logoColor: "#0f766e" },
  { id: 12, title: "AI Engineer", company: "NeuroByte", salary: "12-20 LPA", location: "Chennai", role: "AI/ML", logoText: "NB", logoColor: "#4338ca" }
];

function getRequiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing required element: #${id}`);
  }
  return element as T;
}

const searchInput = getRequiredElement<HTMLInputElement>("searchInput");
const locationFilter = getRequiredElement<HTMLSelectElement>("locationFilter");
const roleFilter = getRequiredElement<HTMLSelectElement>("roleFilter");
const jobsGrid = getRequiredElement<HTMLDivElement>("jobsGrid");
const savedJobsGrid = getRequiredElement<HTMLDivElement>("savedJobsGrid");
const jobCount = getRequiredElement<HTMLDivElement>("jobCount");
const savedCount = getRequiredElement<HTMLDivElement>("savedCount");
const firstStatChip = document.querySelector(".hero-stats .stat-chip");
const heroPrimaryMetric = document.getElementById("heroPrimaryMetric");
const overviewVisibleCount = document.getElementById("overviewVisibleCount");
const overviewSavedCount = document.getElementById("overviewSavedCount");
const filterSummary = document.getElementById("filterSummary");

let savedJobIds: number[] = [];

function loadSavedJobs(): void {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    savedJobIds = [];
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      savedJobIds = parsed
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value));
    } else {
      savedJobIds = [];
    }
  } catch {
    savedJobIds = [];
  }
}

function persistSavedJobs(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedJobIds));
}

function addFilterOptions(selectEl: HTMLSelectElement, values: string[]): void {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  });
}

function getFilteredJobs(): Job[] {
  const query = searchInput.value.trim().toLowerCase();
  const selectedLocation = locationFilter.value;
  const selectedRole = roleFilter.value;

  return jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query);

    const matchesLocation = selectedLocation === "all" || job.location === selectedLocation;
    const matchesRole = selectedRole === "all" || job.role === selectedRole;
    return matchesSearch && matchesLocation && matchesRole;
  });
}

function renderCard(job: Job, isSavedSection: boolean): string {
  const alreadySaved = savedJobIds.includes(job.id);
  const actionButton = isSavedSection
    ? `<button class="btn-remove" data-remove="${job.id}">Remove</button>`
    : `<button class="btn-save" data-save="${job.id}" ${alreadySaved ? "disabled" : ""}>${alreadySaved ? "Saved" : "Save Job"}</button>`;

  return `
    <article class="job-card">
      <div class="company">
        <div class="logo" style="background:${job.logoColor}">${job.logoText}</div>
        <div>
          <h3 class="title">${job.title}</h3>
          <p class="company-name">${job.company}</p>
        </div>
      </div>
      <div class="job-details">
        <p class="detail"><strong>Salary:</strong> ${job.salary}</p>
        <p class="detail"><strong>Location:</strong> ${job.location}</p>
      </div>
      <div class="card-footer">
        <span class="badge">${job.role}</span>
        <div class="card-actions">${actionButton}</div>
      </div>
    </article>
  `;
}

function updateDashboardMetrics(filteredJobs: Job[], savedJobs: Job[]): void {
  if (heroPrimaryMetric) {
    heroPrimaryMetric.textContent = String(jobs.length);
  }

  if (overviewVisibleCount) {
    overviewVisibleCount.textContent = String(filteredJobs.length);
  }

  if (overviewSavedCount) {
    overviewSavedCount.textContent = String(savedJobs.length);
  }

  if (filterSummary) {
    const query = searchInput.value.trim();
    const location = locationFilter.value === "all" ? "all locations" : locationFilter.value;
    const role = roleFilter.value === "all" ? "all roles" : roleFilter.value;
    filterSummary.textContent = query
      ? `"${query}" in ${location} for ${role}`
      : `Showing ${role} in ${location}`;
  }
}

function renderJobs(): void {
  const filteredJobs = getFilteredJobs();

  jobsGrid.innerHTML = filteredJobs.length
    ? filteredJobs.map((job) => renderCard(job, false)).join("")
    : `<div class="empty">No jobs found for the selected filters.</div>`;

  jobCount.textContent = `${filteredJobs.length} job(s) displayed`;

  const savedJobs = jobs.filter((job) => savedJobIds.includes(job.id));
  savedJobsGrid.innerHTML = savedJobs.length
    ? savedJobs.map((job) => renderCard(job, true)).join("")
    : `<div class="empty">No saved jobs yet. Click "Save Job" to bookmark.</div>`;

  savedCount.textContent = `${savedJobs.length} saved job(s)`;
  updateDashboardMetrics(filteredJobs, savedJobs);
}

function initializeFilters(): void {
  const locations = Array.from(new Set(jobs.map((job) => job.location)));
  const roles = Array.from(new Set(jobs.map((job) => job.role)));
  addFilterOptions(locationFilter, locations);
  addFilterOptions(roleFilter, roles);
}

function updateHeroStats(): void {
  if (firstStatChip) {
    firstStatChip.textContent = `${jobs.length} Active Listings`;
  }
}

function handleClicks(event: Event): void {
  const target = event.target as HTMLElement | null;
  const actionElement = target?.closest<HTMLButtonElement>("button[data-save], button[data-remove]");
  if (!actionElement) {
    return;
  }

  const saveId = actionElement.getAttribute("data-save");
  const removeId = actionElement.getAttribute("data-remove");

  if (saveId) {
    const id = Number(saveId);
    if (!savedJobIds.includes(id)) {
      savedJobIds.push(id);
      persistSavedJobs();
      renderJobs();
    }
  }

  if (removeId) {
    const id = Number(removeId);
    savedJobIds = savedJobIds.filter((jobId) => jobId !== id);
    persistSavedJobs();
    renderJobs();
  }
}

function init(): void {
  loadSavedJobs();
  initializeFilters();
  updateHeroStats();
  renderJobs();
  searchInput.addEventListener("input", renderJobs);
  locationFilter.addEventListener("change", renderJobs);
  roleFilter.addEventListener("change", renderJobs);
  document.addEventListener("click", handleClicks);
}

init();
