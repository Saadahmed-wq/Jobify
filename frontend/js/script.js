// ===== API Configuration =====
// Use relative "/api/jobs" when served by Express (localhost:5000 or Railway).
// Fall back to localhost only if index.html is opened directly from disk (file://).
const API_URL =
  window.location.protocol === "file:"
    ? "http://localhost:5000/api/jobs"
    : "/api/jobs";

// Application state loaded dynamically from MongoDB
let jobs = [];
let editingJobId = null;

// ===== Select DOM Elements =====
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

const searchForm = document.getElementById("searchForm");
const searchKeyword = document.getElementById("searchKeyword");
const searchLocation = document.getElementById("searchLocation");
const searchType = document.getElementById("searchType");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

const jobsMessage = document.getElementById("jobsMessage");
const jobsContainer = document.getElementById("jobsContainer");
const jobCount = document.getElementById("jobCount");
const noJobsMessage = document.getElementById("noJobsMessage");

const formHeading = document.getElementById("formHeading");
const formSubtitle = document.getElementById("formSubtitle");
const postJobForm = document.getElementById("postJobForm");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const jobTitleInput = document.getElementById("jobTitle");
const companyNameInput = document.getElementById("companyName");
const jobLocationInput = document.getElementById("jobLocation");
const jobSalaryInput = document.getElementById("jobSalary");
const jobTypeInput = document.getElementById("jobType");
const applicationEmailInput = document.getElementById("applicationEmail");
const jobDescriptionInput = document.getElementById("jobDescription");

const jobModal = document.getElementById("jobModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalCloseFooterBtn = document.getElementById("modalCloseFooterBtn");
const modalJobType = document.getElementById("modalJobType");
const modalTitle = document.getElementById("modalTitle");
const modalCompany = document.getElementById("modalCompany");
const modalLocation = document.getElementById("modalLocation");
const modalSalary = document.getElementById("modalSalary");
const modalEmail = document.getElementById("modalEmail");
const modalDate = document.getElementById("modalDate");
const modalDescription = document.getElementById("modalDescription");
const modalApplyBtn = document.getElementById("modalApplyBtn");

// ===== Mobile Navigation Toggle =====
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("active");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ===== Helpers =====
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showAlert(element, message, type) {
  element.textContent = message;
  element.className = `alert alert-${type}`;
}

function hideAlert(element) {
  element.textContent = "";
  element.className = "alert hidden";
}

function formatDate(isoDate) {
  if (!isoDate) return "N/A";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ===== GET: Fetch All Jobs from MongoDB =====
async function fetchJobs() {
  jobCount.textContent = "Loading jobs...";
  try {
    const response = await fetch(API_URL);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to load jobs");
    }

    jobs = result.data || [];
    filterJobs();
  } catch (error) {
    jobs = [];
    renderJobs([]);
    showAlert(
      jobsMessage,
      `Could not load jobs: ${error.message}. Make sure the backend server is running.`,
      "error"
    );
  }
}

// ===== Render Job Cards =====
function renderJobs(jobList) {
  jobsContainer.innerHTML = "";
  const count = jobList.length;
  jobCount.textContent = count === 1 ? "Showing 1 job" : `Showing ${count} jobs`;

  if (count === 0) {
    noJobsMessage.textContent =
      jobs.length === 0
        ? "No jobs posted yet. Use the Post a Job form below to add the first job!"
        : "No jobs match your search. Try different keywords or clear filters.";
    noJobsMessage.classList.remove("hidden");
    return;
  }

  noJobsMessage.classList.add("hidden");

  jobList.forEach((job) => {
    const shortDescription =
      job.description.length > 105
        ? `${job.description.slice(0, 105).trim()}...`
        : job.description;

    const card = document.createElement("article");
    card.className = "job-card";
    card.innerHTML = `
      <span class="badge">${escapeHTML(job.jobType)}</span>
      <h3>${escapeHTML(job.title)}</h3>
      <p class="job-company">${escapeHTML(job.company)}</p>
      <div class="job-meta">
        <span>${escapeHTML(job.location)}</span>
        <span>${escapeHTML(job.salary)}</span>
      </div>
      <p class="job-excerpt">${escapeHTML(shortDescription)}</p>
      <div class="card-actions">
        <button type="button" class="btn btn-outline btn-sm btn-details">
          View Details
        </button>
        <button type="button" class="btn btn-secondary btn-sm btn-edit">
          Edit
        </button>
        <button type="button" class="btn btn-danger btn-sm btn-delete">
          Delete
        </button>
      </div>
    `;

    card
      .querySelector(".btn-details")
      .addEventListener("click", () => openJobModal(job._id));
    card
      .querySelector(".btn-edit")
      .addEventListener("click", () => startEditJob(job._id));
    card
      .querySelector(".btn-delete")
      .addEventListener("click", () => deleteJob(job._id, job.title));

    jobsContainer.appendChild(card);
  });
}

// ===== Filter / Search Jobs =====
function filterJobs() {
  const keyword = searchKeyword.value.trim().toLowerCase();
  const location = searchLocation.value.trim().toLowerCase();
  const selectedType = searchType.value;

  const filtered = jobs.filter((job) => {
    const matchesKeyword =
      !keyword ||
      job.title.toLowerCase().includes(keyword) ||
      job.company.toLowerCase().includes(keyword) ||
      job.description.toLowerCase().includes(keyword);

    const matchesLocation =
      !location || job.location.toLowerCase().includes(location);

    const matchesType = !selectedType || job.jobType === selectedType;

    return matchesKeyword && matchesLocation && matchesType;
  });

  renderJobs(filtered);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  filterJobs();
  document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
});

searchType.addEventListener("change", filterJobs);

resetFiltersBtn.addEventListener("click", () => {
  searchForm.reset();
  hideAlert(jobsMessage);
  renderJobs(jobs);
});

// ===== GET by ID: Job Details Modal =====
async function openJobModal(jobId) {
  try {
    const response = await fetch(`${API_URL}/${jobId}`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to load job details");
    }

    const job = result.data;
    modalJobType.textContent = job.jobType;
    modalTitle.textContent = job.title;
    modalCompany.textContent = job.company;
    modalLocation.textContent = job.location;
    modalSalary.textContent = job.salary;
    modalEmail.textContent = job.applicationEmail;
    modalDate.textContent = formatDate(job.createdAt);
    modalDescription.textContent = job.description;

    const subject = encodeURIComponent(`Application for ${job.title}`);
    modalApplyBtn.href = `mailto:${job.applicationEmail}?subject=${subject}`;

    jobModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  } catch (error) {
    showAlert(jobsMessage, error.message, "error");
  }
}

function closeJobModal() {
  jobModal.classList.add("hidden");
  document.body.style.overflow = "";
}

closeModalBtn.addEventListener("click", closeJobModal);
modalCloseFooterBtn.addEventListener("click", closeJobModal);

jobModal.addEventListener("click", (event) => {
  if (event.target === jobModal) {
    closeJobModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !jobModal.classList.contains("hidden")) {
    closeJobModal();
  }
});

// ===== Edit Mode Helpers =====
function startEditJob(jobId) {
  const job = jobs.find((item) => item._id === jobId);
  if (!job) return;

  editingJobId = job._id;

  jobTitleInput.value = job.title;
  companyNameInput.value = job.company;
  jobLocationInput.value = job.location;
  jobSalaryInput.value = job.salary;
  jobTypeInput.value = job.jobType;
  applicationEmailInput.value = job.applicationEmail;
  jobDescriptionInput.value = job.description;

  formHeading.textContent = "Edit Job";
  formSubtitle.textContent = `Updating "${job.title}" at ${job.company}.`;
  submitBtn.textContent = "Update Job";
  cancelEditBtn.classList.remove("hidden");
  hideAlert(formMessage);

  document.getElementById("post-job").scrollIntoView({ behavior: "smooth" });
  jobTitleInput.focus();
}

function resetFormMode() {
  editingJobId = null;
  postJobForm.reset();
  formHeading.textContent = "Post a Job";
  formSubtitle.textContent =
    "Fill in the details below to add a new job opening to the board.";
  submitBtn.textContent = "Publish Job";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", () => {
  resetFormMode();
  hideAlert(formMessage);
});

// ===== POST / PUT: Create or Update Job =====
postJobForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const jobData = {
    title: jobTitleInput.value.trim(),
    company: companyNameInput.value.trim(),
    location: jobLocationInput.value.trim(),
    salary: jobSalaryInput.value.trim(),
    jobType: jobTypeInput.value,
    applicationEmail: applicationEmailInput.value.trim(),
    description: jobDescriptionInput.value.trim(),
  };

  // Frontend validation
  const hasEmptyField = Object.values(jobData).some((value) => !value);
  if (hasEmptyField) {
    showAlert(formMessage, "Please fill in all required fields.", "error");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(jobData.applicationEmail)) {
    showAlert(
      formMessage,
      "Please enter a valid application email address.",
      "error"
    );
    return;
  }

  const isEditing = Boolean(editingJobId);
  const url = isEditing ? `${API_URL}/${editingJobId}` : API_URL;
  const method = isEditing ? "PUT" : "POST";

  submitBtn.disabled = true;
  submitBtn.textContent = isEditing ? "Updating..." : "Publishing...";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jobData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Request failed");
    }

    resetFormMode();
    hideAlert(jobsMessage);

    if (!isEditing) {
      searchForm.reset();
    }

    await fetchJobs();

    showAlert(
      formMessage,
      isEditing
        ? `"${result.data.title}" has been updated in MongoDB!`
        : `"${result.data.title}" has been published to MongoDB! Click "Find Jobs" above to view it.`,
      "success"
    );
    formMessage.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (error) {
    showAlert(formMessage, `Error: ${error.message}`, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingJobId ? "Update Job" : "Publish Job";
  }
});

// ===== DELETE: Remove a Job from MongoDB =====
async function deleteJob(jobId, jobTitle) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${jobTitle}"?`
  );
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/${jobId}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete job");
    }

    if (editingJobId === jobId) {
      resetFormMode();
    }

    closeJobModal();
    await fetchJobs();

    showAlert(
      jobsMessage,
      `"${jobTitle}" has been deleted from MongoDB.`,
      "success"
    );
  } catch (error) {
    showAlert(jobsMessage, `Delete failed: ${error.message}`, "error");
  }
}

// ===== Initial Load from Backend =====
fetchJobs();
