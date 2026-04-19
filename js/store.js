// Store.js - Handles all localStorage interactions

const Store = {
    keys: {
        USERS: 'skill_exchange_users',
        CURRENT_USER: 'skill_exchange_current_user',
        REQUESTS: 'skill_exchange_requests'
    },

    // --- Users ---
    getUsers() {
        return JSON.parse(localStorage.getItem(this.keys.USERS)) || [];
    },

    saveUsers(users) {
        localStorage.setItem(this.keys.USERS, JSON.stringify(users));
    },

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    },

    getUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    },

    createUser(user) {
        const users = this.getUsers();
        if (this.getUserByEmail(user.email)) {
            throw new Error('User with this email already exists');
        }
        const newUser = {
            ...user,
            id: Date.now().toString() + Math.random().toString(),
            skillsOffered: user.skillsOffered || [],
            skillsWanted: user.skillsWanted || []
        };
        users.push(newUser);
        this.saveUsers(users);
        return newUser;
    },

    updateUser(updatedUser) {
        let users = this.getUsers();
        users = users.map(u => u.id === updatedUser.id ? updatedUser : u);
        this.saveUsers(users);
        // If updating current user, refresh current user state
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === updatedUser.id) {
            this.setCurrentUser(updatedUser);
        }
    },

    // --- Auth ---
    setCurrentUser(user) {
        localStorage.setItem(this.keys.CURRENT_USER, JSON.stringify(user));
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem(this.keys.CURRENT_USER));
    },

    logout() {
        localStorage.removeItem(this.keys.CURRENT_USER);
    },

    login(email, password) {
        const user = this.getUserByEmail(email);
        if (user && user.password === password) {
            this.setCurrentUser(user);
            return user;
        }
        throw new Error('Invalid email or password');
    },

    // --- Requests ---
    getRequests() {
        return JSON.parse(localStorage.getItem(this.keys.REQUESTS)) || [];
    },

    saveRequests(requests) {
        localStorage.setItem(this.keys.REQUESTS, JSON.stringify(requests));
    },

    createRequest(fromUserId, toUserId, skillName) {
        const requests = this.getRequests();
        const newReq = {
            id: Date.now().toString(),
            fromUserId,
            toUserId,
            skillName,
            status: 'pending', // pending, accepted, rejected
            createdAt: new Date().toISOString()
        };
        requests.push(newReq);
        this.saveRequests(requests);
        return newReq;
    },

    updateRequestStatus(requestId, status) {
        let requests = this.getRequests();
        requests = requests.map(req => {
            if (req.id === requestId) {
                return { ...req, status };
            }
            return req;
        });
        this.saveRequests(requests);
    },

    getRequestsForUser(userId) {
        const reqs = this.getRequests();
        return {
            sent: reqs.filter(r => r.fromUserId === userId),
            received: reqs.filter(r => r.toUserId === userId)
        };
    }
};
