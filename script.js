// script.js

document.addEventListener('DOMContentLoaded', () => {
    // Auto-Sync existing users to Backend (Handles persistence)
    const syncToBackend = () => {
        const localUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        if (localUsers.length > 0) {
            fetch('http://localhost:5000/api/admin/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ localUsers })
            }).then(() => console.log('Data synced to backend.'))
              .catch(() => console.log('Backend not reachable for sync.'));
        }
    };
    syncToBackend();

    // Dark mode logic
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (darkModeToggle) darkModeToggle.innerText = '☀️ مضيء';
    }
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            if (document.documentElement.getAttribute('data-theme') === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                darkModeToggle.innerText = '🌙 مظلم';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                darkModeToggle.innerText = '☀️ مضيء';
            }
        });
    }

    // Auth Button Switch logic
    const authBtn = document.getElementById('auth-btn');
    if (localStorage.getItem('isLoggedIn') === 'true' && authBtn) {
        authBtn.innerText = 'حسابي';
        authBtn.onclick = () => window.location.href = 'profile.html';
    }

    // Form submission animation
    const form = document.querySelector('.uiverse-input-group');
    const submitBtn = document.querySelector('.uiverse-submit-btn');
    const inputField = document.querySelector('.uiverse-input');

    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if(inputField.value) {
                // Save original state
                const originalText = submitBtn.innerText;
                const originalBg = submitBtn.style.backgroundColor;
                
                // Loading state
                submitBtn.innerText = 'جاري...';
                
                // Success state simulation
                setTimeout(() => {
                    submitBtn.innerText = 'تم الاشتراك!';
                    submitBtn.style.backgroundColor = '#10b981'; // Success green
                    
                    // Reset after 3 seconds
                    setTimeout(() => {
                        submitBtn.innerText = originalText;
                        submitBtn.style.backgroundColor = originalBg;
                        inputField.value = '';
                    }, 3000);
                }, 1500);
            }
        });
    }

    // Scroll reveal animation for cards
    const cards = document.querySelectorAll('.uiverse-card');
    
    // Initial state
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease-out';
    });

    // Observer for reveal
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 150); // Stagger effect
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    cards.forEach(card => observer.observe(card));

    // Populate Facts with Infinite Scroll (Handles 2,000,000)
    const factsList = document.getElementById('facts-list');
    let currentIndex = 0;
    const batchSize = 30;

    function renderMoreFacts() {
        if (!factsList || typeof getFact === 'undefined') return;
        
        const limit = Math.min(currentIndex + batchSize, window.TOTAL_FACTS);
        for (let i = currentIndex; i < limit; i++) {
            const fact = getFact(i);
            const li = document.createElement('li');
            li.className = 'fact-item';
            
            li.innerHTML = `
                <div>
                    <div class="fact-header">
                        <span class="fact-number">#${i + 1}</span>
                        <span class="fact-badge">هل تعلم؟ 🌟</span>
                    </div>
                    <div class="fact-body">
                        <p>${fact}</p>
                    </div>
                </div>
                <div class="fact-actions">
                    <button class="action-btn fav-btn" title="أضف للمفضلة">🤍</button>
                    <button class="action-btn download-btn" title="تنزيل المعلومة">⬇️</button>
                </div>
            `;
            
            setupFactInteractions(li, i, fact);
            factsList.appendChild(li);
        }
        currentIndex = limit;
    }

    function setupFactInteractions(li, index, factText) {
        const favBtn = li.querySelector('.fav-btn');
        const downloadBtn = li.querySelector('.download-btn');
        
        let favIds = JSON.parse(localStorage.getItem('favFactsIds') || '[]');
        if (favIds.includes(index)) {
            favBtn.classList.add('active');
            favBtn.innerText = '❤️';
        }
        
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            let currentFavs = JSON.parse(localStorage.getItem('favFactsIds') || '[]');
            if (currentFavs.includes(index)) {
                currentFavs = currentFavs.filter(id => id !== index);
                favBtn.classList.remove('active');
                favBtn.innerText = '🤍';
            } else {
                currentFavs.push(index);
                favBtn.classList.add('active');
                favBtn.innerText = '❤️';
            }
            localStorage.setItem('favFactsIds', JSON.stringify(currentFavs));
        });
        
        downloadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const blob = new Blob([`معلومة رقم ${index + 1}:\n\n${factText}\n\n-- معلومات برو --`], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `معلومة_${index + 1}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
        
        li.addEventListener('click', (e) => {
            // Expansion logic
            if (li.classList.contains('expanded')) {
                li.classList.remove('expanded');
                document.body.style.overflow = 'auto';
            } else {
                // Remove expanded from other cards
                document.querySelectorAll('.fact-item.expanded').forEach(c => c.classList.remove('expanded'));
                li.classList.add('expanded');
                document.body.style.overflow = 'hidden'; // Prevent background scroll
            }

            // Read logic logic
            let readIds = JSON.parse(localStorage.getItem('readFactsIds') || '[]');
            if (!readIds.includes(index)) {
                readIds.push(index);
                localStorage.setItem('readFactsIds', JSON.stringify(readIds));
                li.classList.add('read-fact');
            }
        });

        let readIds = JSON.parse(localStorage.getItem('readFactsIds') || '[]');
        if (readIds.includes(index)) {
            li.classList.add('read-fact');
        }
    }

    if (factsList) {
        renderMoreFacts();
        window.addEventListener('scroll', () => {
            if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 800) {
                if (currentIndex < window.TOTAL_FACTS) {
                    renderMoreFacts();
                }
            }
        });
    }

    // Search Engine Logic
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const items = document.querySelectorAll('.fact-item');
            items.forEach(item => {
                const text = item.innerText.toLowerCase();
                item.style.display = text.includes(query) ? 'block' : 'none';
            });
        });
    }

    // Login Form functionality
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-password').value;
            const btn = loginForm.querySelector('button[type="submit"]');
            
            // Check users in localStorage
            const localUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            const user = localUsers.find(u => u.email === email);
            
            if (!user) {
                alert('عذراً! هذا الحساب غير موجود. يرجى إنشاء حساب أولاً.');
                return;
            }
            
            if (user.password !== pass) {
                alert('كلمة المرور غير صحيحة! يرجى المحاولة مرة أخرى.');
                return;
            }

            const originalText = btn.innerHTML;
            btn.innerHTML = '<span>جاري التحقق...</span>';
            btn.style.opacity = '0.8';
            
            setTimeout(() => {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userName', user.name);
                localStorage.setItem('userEmail', user.email);
                localStorage.setItem('userPhone', user.phone);
                
                btn.innerHTML = '<span>تم تسجيل الدخول بنجاح!</span>';
                btn.style.backgroundColor = '#10b981'; // Success Green
                
                setTimeout(() => {
                    window.location.href = 'index.html'; // Redirect to home
                }, 1000);
            }, 1000);
        });
    }

    // Signup Form functionality
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = signupForm.querySelector('button[type="submit"]');
            
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const phone = document.getElementById('signup-phone').value;
            const password = document.getElementById('signup-password').value;
            const imgFile = document.getElementById('signup-img').files[0];
            
            // Save to local user list
            let localUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            if (localUsers.find(u => u.email === email)) {
                alert('هذا الحساب مسجل مسبقاً! جرب تسجيل الدخول.');
                return;
            }
            
            const signupProcess = (avatarData) => {
                const userData = { name, email, phone: phone || 'غير مسجل', password, avatar: avatarData || '' };
                
                // Save to localStorage (Main functioning)
                localUsers.push(userData);
                localStorage.setItem('registeredUsers', JSON.stringify(localUsers));

                // Send to Backend (For Admin View)
                fetch('http://localhost:5000/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                }).catch(err => console.log('Backend not running, but local save succeeded.'));

                btn.innerHTML = '<span>جاري إنشاء الحساب...</span>';
                btn.style.opacity = '0.8';
                
                setTimeout(() => {
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('userName', name);
                    localStorage.setItem('userEmail', email);
                    localStorage.setItem('userPhone', phone || 'غير مسجل');
                    if (avatarData) localStorage.setItem('userAvatar', avatarData);
                    
                    btn.innerHTML = '<span>تم الإنشاء بنجاح!</span>';
                    btn.style.backgroundColor = '#10b981';
                    
                    setTimeout(() => {
                        window.location.href = 'index.html'; // Redirect to home
                    }, 1500);
                }, 1500);
            };

            if (imgFile) {
                const reader = new FileReader();
                reader.onload = (e) => signupProcess(e.target.result);
                reader.readAsDataURL(imgFile);
            } else {
                signupProcess('');
            }
        });
    }

    // Back to Top Button Logic
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 800) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});
