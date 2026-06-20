/**
 * CareerFlow - Job Opportunities Portal JS Engine
 * Handles fetching, filtering, pagination, dark mode, mobile menu, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- APPLICATION STATE ---
  let jobs = [];
  let filteredJobs = [];
  let currentPage = 1;
  const itemsPerPage = 6;

  let searchQuery = '';
  let selectedLocation = 'all';
  let selectedCompany = 'all';
  let selectedTypes = [];

  // --- DOM ELEMENTS ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const heroSearchInput = document.getElementById('hero-search-input');
  const heroSearchBtn = document.getElementById('hero-search-btn');
  const locationSelect = document.getElementById('location-select');
  const companySelect = document.getElementById('company-select');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const jobCardsGrid = document.getElementById('job-cards-grid');
  const resultsCount = document.getElementById('results-count');
  const errorBanner = document.getElementById('error-banner');
  const retryBtn = document.getElementById('retry-btn');
  
  // Pagination
  const paginationControls = document.getElementById('pagination-controls');
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const pageNumbersContainer = document.getElementById('page-numbers-container');

  // Newsletter Form
  const subscribeForm = document.getElementById('subscribe-form');
  const subscriberName = document.getElementById('subscriber-name');
  const subscriberEmail = document.getElementById('subscriber-email');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const subscribeSuccess = document.getElementById('subscribe-success');

  // --- DARK MODE TOGGLE ---
  const initTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  const toggleTheme = () => {
    if (document.body.classList.contains('dark-mode')) {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    }
  };

  themeToggleBtn.addEventListener('click', toggleTheme);
  initTheme();

  // --- MOBILE NAVIGATION DRAWER ---
  const toggleMobileMenu = () => {
    const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
    mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
    mobileNav.classList.toggle('active-menu');
    mobileNav.setAttribute('aria-hidden', isExpanded);
  };

  mobileMenuToggle.addEventListener('click', toggleMobileMenu);

  // Close drawer when clicking mobile links
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('active-menu');
      mobileNav.setAttribute('aria-hidden', 'true');
    });
  });

  // --- DATA FETCHING (LOCAL MOCK API) ---
  const fetchJobs = async () => {
    showSkeletons();
    errorBanner.classList.add('hidden');
    resultsCount.textContent = 'Loading opportunities...';
    
    try {
      // Simulate real-world API latency (800ms) to show skeletons
      await new Promise(resolve => setTimeout(resolve, 800));

      const response = await fetch('./data/jobs.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      jobs = await response.json();
      filteredJobs = [...jobs];
      
      populateFilterOptions();
      applyFilters();
    } catch (err) {
      console.error('Failed to fetch job data:', err);
      showErrorState();
    }
  };

  const showSkeletons = () => {
    paginationControls.classList.add('hidden');
    jobCardsGrid.innerHTML = `
      <div class="skeleton-card">
        <div class="skeleton-circle"></div>
        <div class="skeleton-text skeleton-title"></div>
        <div class="skeleton-text skeleton-sub"></div>
        <div class="skeleton-tags">
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
        </div>
      </div>
      <div class="skeleton-card">
        <div class="skeleton-circle"></div>
        <div class="skeleton-text skeleton-title"></div>
        <div class="skeleton-text skeleton-sub"></div>
        <div class="skeleton-tags">
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
        </div>
      </div>
      <div class="skeleton-card">
        <div class="skeleton-circle"></div>
        <div class="skeleton-text skeleton-title"></div>
        <div class="skeleton-text skeleton-sub"></div>
        <div class="skeleton-tags">
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
          <span class="skeleton-tag"></span>
        </div>
      </div>
    `;
  };

  const showErrorState = () => {
    jobCardsGrid.innerHTML = '';
    resultsCount.textContent = '0 jobs found';
    errorBanner.classList.remove('hidden');
    paginationControls.classList.add('hidden');
  };

  retryBtn.addEventListener('click', fetchJobs);

  // --- POPULATE UNIQUE FILTER OPTIONS ---
  const populateFilterOptions = () => {
    const locations = new Set();
    const companies = new Set();

    jobs.forEach(job => {
      if (job.location) locations.add(job.location);
      if (job.company) companies.add(job.company);
    });

    // Populate Locations
    locationSelect.innerHTML = '<option value="all">All Locations</option>';
    Array.from(locations).sort().forEach(loc => {
      const option = document.createElement('option');
      option.value = loc;
      option.textContent = loc;
      locationSelect.appendChild(option);
    });

    // Populate Companies
    companySelect.innerHTML = '<option value="all">All Companies</option>';
    Array.from(companies).sort().forEach(comp => {
      const option = document.createElement('option');
      option.value = comp;
      option.textContent = comp;
      companySelect.appendChild(option);
    });
  };

  // --- FILTERING LOGIC ---
  const applyFilters = () => {
    filteredJobs = jobs.filter(job => {
      // 1. Search Query match
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || 
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.tags.some(tag => tag.toLowerCase().includes(query));

      // 2. Location match
      const matchesLocation = selectedLocation === 'all' || job.location === selectedLocation;

      // 3. Company match
      const matchesCompany = selectedCompany === 'all' || job.company === selectedCompany;

      // 4. Job Type match (checked items)
      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(job.type);

      return matchesSearch && matchesLocation && matchesCompany && matchesType;
    });

    currentPage = 1;
    renderResults();
  };

  // Setup Filter Event Listeners
  heroSearchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    applyFilters();
  });

  heroSearchBtn.addEventListener('click', () => {
    searchQuery = heroSearchInput.value;
    applyFilters();
    // Scroll smoothly to jobs section on mobile searches
    document.getElementById('jobs-section').scrollIntoView({ behavior: 'smooth' });
  });

  locationSelect.addEventListener('change', (e) => {
    selectedLocation = e.target.value;
    applyFilters();
  });

  companySelect.addEventListener('change', (e) => {
    selectedCompany = e.target.value;
    applyFilters();
  });

  // Job Type Checkboxes
  const checkboxes = document.querySelectorAll('input[name="job-type"]');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      selectedTypes = Array.from(checkboxes)
        .filter(input => input.checked)
        .map(input => input.value);
      applyFilters();
    });
  });

  // Clear Filters
  clearFiltersBtn.addEventListener('click', () => {
    searchQuery = '';
    selectedLocation = 'all';
    selectedCompany = 'all';
    selectedTypes = [];
    
    heroSearchInput.value = '';
    locationSelect.value = 'all';
    companySelect.value = 'all';
    checkboxes.forEach(cb => cb.checked = false);

    applyFilters();
  });

  // --- RENDER JOBS & PAGINATION ---
  const renderResults = () => {
    renderJobs();
    renderPagination();
  };

  const renderJobs = () => {
    jobCardsGrid.innerHTML = '';
    
    if (filteredJobs.length === 0) {
      resultsCount.textContent = '0 jobs found';
      jobCardsGrid.innerHTML = `
        <div class="empty-state" role="status">
          <svg class="empty-state-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M8 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <h3>No jobs match your search</h3>
          <p>Try loosening your search terms or clearing some filters.</p>
        </div>
      `;
      return;
    }

    resultsCount.textContent = `Showing ${filteredJobs.length} job${filteredJobs.length > 1 ? 's' : ''}`;

    // Get active slice
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredJobs.length);
    const jobsToRender = filteredJobs.slice(startIndex, endIndex);

    jobsToRender.forEach(job => {
      const card = document.createElement('article');
      card.className = 'job-card';
      card.tabIndex = 0; // Accessible keyboard focus
      card.setAttribute('aria-label', `${job.title} at ${job.company}`);

      // Assemble tag elements
      const tagsHTML = job.tags.map(tag => `<span class="card-tag">${tag}</span>`).join('');

      card.innerHTML = `
        <div class="card-top">
          <div class="company-logo-badge" style="background-color: ${job.logo_bg};" aria-hidden="true">
            ${job.logo_letter}
          </div>
          <div class="card-title-group">
            <h3>${job.title}</h3>
            <div class="card-company-name">${job.company}</div>
          </div>
        </div>
        <p class="card-desc">${job.description}</p>
        <div class="card-meta-tags">
          ${tagsHTML}
        </div>
        <div class="card-bottom">
          <div class="card-meta-info">
            <div class="info-item" aria-label="Location">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>${job.location}</span>
            </div>
            <div class="info-item" aria-label="Job Type">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
              </svg>
              <span>${job.type}</span>
            </div>
          </div>
          <span class="info-item" aria-label="Salary">${job.salary}</span>
        </div>
      `;

      // Card keyboard trigger to simulate applying
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          alert(`Applying for ${job.title} at ${job.company}!`);
        }
      });
      card.addEventListener('click', () => {
        alert(`Applying for ${job.title} at ${job.company}!`);
      });

      jobCardsGrid.appendChild(card);
    });
  };

  const renderPagination = () => {
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    
    if (totalPages <= 1) {
      paginationControls.classList.add('hidden');
      return;
    }

    paginationControls.classList.remove('hidden');
    pageNumbersContainer.innerHTML = '';

    // Prev Button
    prevPageBtn.disabled = currentPage === 1;
    prevPageBtn.setAttribute('aria-disabled', currentPage === 1);

    // Next Button
    nextPageBtn.disabled = currentPage === totalPages;
    nextPageBtn.setAttribute('aria-disabled', currentPage === totalPages);

    // Page Buttons
    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
      pageBtn.textContent = i;
      pageBtn.setAttribute('aria-label', `Go to page ${i}`);
      if (currentPage === i) {
        pageBtn.setAttribute('aria-current', 'page');
      }

      pageBtn.addEventListener('click', () => {
        currentPage = i;
        renderResults();
        document.getElementById('jobs-section').scrollIntoView({ behavior: 'smooth' });
      });

      pageNumbersContainer.appendChild(pageBtn);
    }
  };

  // Pagination navigation listeners
  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderResults();
      document.getElementById('jobs-section').scrollIntoView({ behavior: 'smooth' });
    }
  });

  nextPageBtn.addEventListener('click', () => {
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderResults();
      document.getElementById('jobs-section').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // --- FORM VALIDATION ---
  const validateForm = (e) => {
    e.preventDefault();
    
    let isNameValid = false;
    let isEmailValid = false;

    // Reset Success View
    subscribeSuccess.classList.add('hidden');

    // 1. Name validation
    const nameVal = subscriberName.value.trim();
    if (!nameVal) {
      subscriberName.classList.add('invalid');
      nameError.textContent = 'Name is required.';
      subscriberName.setAttribute('aria-invalid', 'true');
    } else if (nameVal.length < 2) {
      subscriberName.classList.add('invalid');
      nameError.textContent = 'Name must be at least 2 characters.';
      subscriberName.setAttribute('aria-invalid', 'true');
    } else {
      subscriberName.classList.remove('invalid');
      nameError.textContent = '';
      subscriberName.setAttribute('aria-invalid', 'false');
      isNameValid = true;
    }

    // 2. Email validation
    const emailVal = subscriberEmail.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal) {
      subscriberEmail.classList.add('invalid');
      emailError.textContent = 'Email address is required.';
      subscriberEmail.setAttribute('aria-invalid', 'true');
    } else if (!emailRegex.test(emailVal)) {
      subscriberEmail.classList.add('invalid');
      emailError.textContent = 'Please enter a valid email address.';
      subscriberEmail.setAttribute('aria-invalid', 'true');
    } else {
      subscriberEmail.classList.remove('invalid');
      emailError.textContent = '';
      subscriberEmail.setAttribute('aria-invalid', 'false');
      isEmailValid = true;
    }

    // If fully valid
    if (isNameValid && isEmailValid) {
      subscribeSuccess.classList.remove('hidden');
      
      // Clear inputs
      subscriberName.value = '';
      subscriberEmail.value = '';
      
      // Hide banner after 5 seconds
      setTimeout(() => {
        subscribeSuccess.classList.add('hidden');
      }, 5000);
    }
  };

  subscribeForm.addEventListener('submit', validateForm);

  // Real-time validations on blur
  subscriberName.addEventListener('blur', () => {
    if (subscriberName.value.trim().length >= 2) {
      subscriberName.classList.remove('invalid');
      nameError.textContent = '';
    }
  });

  subscriberEmail.addEventListener('blur', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(subscriberEmail.value.trim())) {
      subscriberEmail.classList.remove('invalid');
      emailError.textContent = '';
    }
  });

  // --- INITIALIZE APPLICATION ---
  fetchJobs();
});
