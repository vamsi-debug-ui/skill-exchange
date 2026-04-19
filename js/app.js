// app.js - Main logic

document.addEventListener('DOMContentLoaded', () => {
    // Current page determination
    const path = window.location.pathname;
    const isDashboard = path.includes('dashboard.html');
    const isProfile = path.includes('profile.html');
    const isIndex = !isDashboard && !isProfile; // default to true if on root

    const currentUser = Store.getCurrentUser();

    // Global Logout handler
    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Store.logout();
            window.location.href = 'index.html';
        });
    }

    // --- Index / Auth Page Logic ---
    if (isIndex) {
        if (currentUser) {
            window.location.href = 'dashboard.html';
            return;
        }

        const showLogin = document.getElementById('show-login');
        const showSignup = document.getElementById('show-signup');
        const loginFormContainer = document.getElementById('login-form');
        const signupFormContainer = document.getElementById('signup-form');

        // Toggle forms
        if (showLogin && showSignup) {
            showSignup.addEventListener('click', () => {
                loginFormContainer.classList.add('hide');
                signupFormContainer.classList.remove('hide');
            });
            showLogin.addEventListener('click', () => {
                signupFormContainer.classList.add('hide');
                loginFormContainer.classList.remove('hide');
            });
        }

        // Handle Login
        const formLogin = document.getElementById('form-login');
        if (formLogin) {
            formLogin.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('login-email').value;
                const pass = document.getElementById('login-pass').value;
                const errorDiv = document.getElementById('login-error');
                
                try {
                    Store.login(email, pass);
                    window.location.href = 'dashboard.html';
                } catch (err) {
                    errorDiv.textContent = err.message;
                }
            });
        }

        // Handle Signup
        const formSignup = document.getElementById('form-signup');
        if (formSignup) {
            formSignup.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('signup-name').value;
                const email = document.getElementById('signup-email').value;
                const pass = document.getElementById('signup-pass').value;
                const errorDiv = document.getElementById('signup-error');
                
                try {
                    const newUser = Store.createUser({ name, email, password: pass });
                    Store.setCurrentUser(newUser); // auto login
                    window.location.href = 'dashboard.html';
                } catch (err) {
                    errorDiv.textContent = err.message;
                }
            });
        }
    }

    // --- Protected Routes ---
    if (isDashboard || isProfile) {
        if (!currentUser) {
            window.location.href = 'index.html';
            return;
        }
    }

    // --- Dashboard Logic ---
    if (isDashboard) {
        const usersGrid = document.getElementById('users-grid');
        const searchInput = document.getElementById('search-input');
        
        // Tabs
        const tabAll = document.getElementById('tab-all');
        const tabRequests = document.getElementById('tab-requests');
        const requestsView = document.getElementById('requests-view');

        tabAll.addEventListener('click', () => {
            tabAll.classList.add('active');
            tabRequests.classList.remove('active');
            usersGrid.classList.remove('hide');
            requestsView.classList.add('hide');
        });

        tabRequests.addEventListener('click', () => {
            tabRequests.classList.add('active');
            tabAll.classList.remove('active');
            requestsView.classList.remove('hide');
            usersGrid.classList.add('hide');
            renderRequests();
        });

        const renderUsers = (filter = '') => {
            if (!usersGrid) return;
            const users = Store.getUsers().filter(u => u.id !== currentUser.id); // exclude self
            
            const filtered = users.filter(u => {
                const searchStr = filter.toLowerCase();
                return u.name.toLowerCase().includes(searchStr) || 
                       u.skillsOffered.some(s => s.toLowerCase().includes(searchStr)) ||
                       u.skillsWanted.some(s => s.toLowerCase().includes(searchStr));
            });

            if (filtered.length === 0) {
                usersGrid.innerHTML = `<div class="empty-state">No users or skills found matching '${filter}'.</div>`;
                return;
            }

            usersGrid.innerHTML = filtered.map(u => `
                <div class="glass card">
                    <div class="card-header">
                        <div class="avatar">${u.name.charAt(0).toUpperCase()}</div>
                        <div>
                            <div class="card-title">${u.name}</div>
                            <div class="card-subtitle">Member</div>
                        </div>
                    </div>
                    <div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Offers:</div>
                        <div>
                            ${u.skillsOffered.length ? u.skillsOffered.map(s => `<span class="badge badge-offer">${s}</span>`).join('') : '<span class="badge">None listed</span>'}
                        </div>
                    </div>
                    <div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Wants:</div>
                        <div>
                            ${u.skillsWanted.length ? u.skillsWanted.map(s => `<span class="badge badge-want">${s}</span>`).join('') : '<span class="badge">None listed</span>'}
                        </div>
                    </div>
                    ${u.skillsOffered.length ? `
                        <div style="margin-top: auto; padding-top: 1rem;">
                            <button class="btn btn-primary btn-request" style="width: 100%; padding: 0.5rem;" data-id="${u.id}" data-skill="${u.skillsOffered[0]}">Request Exchange</button>
                        </div>
                    ` : ''}
                </div>
            `).join('');

            // Attach listeners to request buttons
            document.querySelectorAll('.btn-request').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const toId = e.target.getAttribute('data-id');
                    const skill = e.target.getAttribute('data-skill');
                    Store.createRequest(currentUser.id, toId, skill);
                    alert(`Exchange request sent for ${skill}!`);
                });
            });
        };

        if (searchInput) {
            searchInput.addEventListener('input', (e) => renderUsers(e.target.value));
        }

        const renderRequests = () => {
            const reqData = Store.getRequestsForUser(currentUser.id);
            const sentContainer = document.getElementById('requests-sent');
            const recContainer = document.getElementById('requests-received');

            if (sentContainer) {
                if (reqData.sent.length === 0) {
                    sentContainer.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">No requests sent.</div>`;
                } else {
                    sentContainer.innerHTML = reqData.sent.map(r => {
                        const targetUser = Store.getUserById(r.toUserId);
                        return `
                        <div class="glass card" style="padding: 1rem;">
                            <div class="card-title" style="font-size: 1rem;">Request for ${r.skillName}</div>
                            <div class="card-subtitle">To: ${targetUser ? targetUser.name : 'Unknown User'}</div>
                            <div class="req-status status-${r.status}" style="margin-top: 0.5rem;">Status: ${r.status.toUpperCase()}</div>
                        </div>
                        `;
                    }).join('');
                }
            }

            if (recContainer) {
                if (reqData.received.length === 0) {
                    recContainer.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">No requests received.</div>`;
                } else {
                    recContainer.innerHTML = reqData.received.map(r => {
                        const fromUser = Store.getUserById(r.fromUserId);
                        return `
                        <div class="glass card" style="padding: 1rem;">
                            <div class="card-title" style="font-size: 1rem;">They want: ${r.skillName}</div>
                            <div class="card-subtitle">From: ${fromUser ? fromUser.name : 'Unknown User'}</div>
                            <div class="req-status status-${r.status}" style="margin-top: 0.5rem; display:flex; justify-content: space-between; align-items:center;">
                                <span>Status: ${r.status.toUpperCase()}</span>
                                ${r.status === 'pending' ? `
                                <div>
                                    <button class="btn btn-secondary btn-acpt" style="padding: 0.25rem 0.75rem; font-size: 0.75rem;" data-req="${r.id}">Accept</button>
                                </div>
                                ` : ''}
                            </div>
                        </div>
                        `;
                    }).join('');

                    // Accept request listeners
                    document.querySelectorAll('.btn-acpt').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const reqId = e.target.getAttribute('data-req');
                            Store.updateRequestStatus(reqId, 'accepted');
                            renderRequests(); // re-render
                            alert('Request accepted!');
                        });
                    });
                }
            }
        };

        // Init dashboard
        renderUsers();
    }

    // --- Profile Logic ---
    if (isProfile) {
        document.getElementById('profile-name').textContent = currentUser.name;
        document.getElementById('profile-email').textContent = currentUser.email;
        document.getElementById('profile-initial').textContent = currentUser.name.charAt(0).toUpperCase();

        const offeredList = document.getElementById('offered-list');
        const wantedList = document.getElementById('wanted-list');

        const renderProfileSkills = () => {
            // Re-fetch user in case of updates
            const user = Store.getUserById(currentUser.id);
            Store.setCurrentUser(user); // keep sync

            const renderBadgeList = (skills, type) => {
                if (!skills || skills.length === 0) return '<div class="empty-state" style="padding: 1rem;">None added yet.</div>';
                return skills.map(s => `
                    <span class="badge ${type === 'offer' ? 'badge-offer' : 'badge-want'}" style="margin: 0.25rem; display:inline-flex; align-items:center;">
                        ${s}
                        <button class="btn-remove-skill" data-skill="${s}" data-type="${type}" style="background:none; border:none; color:inherit; margin-left:8px; cursor:pointer; font-weight:bold;">&times;</button>
                    </span>
                `).join('');
            };

            offeredList.innerHTML = renderBadgeList(user.skillsOffered, 'offer');
            wantedList.innerHTML = renderBadgeList(user.skillsWanted, 'want');

            // Attach remove listeners
            document.querySelectorAll('.btn-remove-skill').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const skill = e.target.getAttribute('data-skill');
                    const type = e.target.getAttribute('data-type');
                    
                    const u = Store.getUserById(user.id);
                    if (type === 'offer') {
                        u.skillsOffered = u.skillsOffered.filter(s => s !== skill);
                    } else {
                        u.skillsWanted = u.skillsWanted.filter(s => s !== skill);
                    }
                    Store.updateUser(u);
                    renderProfileSkills();
                });
            });
        };

        const formAddOffer = document.getElementById('form-add-offer');
        const formAddWant = document.getElementById('form-add-want');

        if (formAddOffer) {
            formAddOffer.addEventListener('submit', (e) => {
                e.preventDefault();
                const inputBtn = document.getElementById('input-offer');
                const val = inputBtn.value.trim();
                if (val) {
                    const u = Store.getUserById(currentUser.id);
                    if (!u.skillsOffered.includes(val)) {
                        u.skillsOffered.push(val);
                        Store.updateUser(u);
                        renderProfileSkills();
                    }
                    inputBtn.value = '';
                }
            });
        }

        if (formAddWant) {
            formAddWant.addEventListener('submit', (e) => {
                e.preventDefault();
                const inputBtn = document.getElementById('input-want');
                const val = inputBtn.value.trim();
                if (val) {
                    const u = Store.getUserById(currentUser.id);
                    if (!u.skillsWanted.includes(val)) {
                        u.skillsWanted.push(val);
                        Store.updateUser(u);
                        renderProfileSkills();
                    }
                    inputBtn.value = '';
                }
            });
        }

        renderProfileSkills();
    }
});
