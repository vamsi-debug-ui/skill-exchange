// mockData.js - Pre-loads some initial data if the store is empty

function initializeMockData() {
    let existingUsers = Store.getUsers();
    
    const mockUsers = [
        {
            name: "Alex Dev",
            email: "alex@example.com",
            password: "password123",
            skillsOffered: ["React", "CSS", "UI Design"],
            skillsWanted: ["Python", "Machine Learning"]
        },
        {
            name: "Sam Tech",
            email: "sam@example.com",
            password: "password123",
            skillsOffered: ["Python", "Docker", "Node.js"],
            skillsWanted: ["UI Design", "Public Speaking"]
        },
        {
            name: "Jamie Design",
            email: "jamie@example.com",
            password: "password123",
            skillsOffered: ["Figma", "Digital Art", "UX Research"],
            skillsWanted: ["React", "HTML"]
        }
    ];

    // Check if we need to initialize or fix broken dummy users
    let needsUpdate = false;
    
    if (existingUsers.length === 0) {
        needsUpdate = true;
    } else {
        // If the dummy users are present but have 0 skills (due to previous bug), delete them & recreate
        const alex = existingUsers.find(u => u.email === "alex@example.com");
        if (alex && alex.skillsOffered.length === 0) {
            existingUsers = existingUsers.filter(u => u.email !== "alex@example.com" && u.email !== "sam@example.com" && u.email !== "jamie@example.com");
            Store.saveUsers(existingUsers);
            needsUpdate = true;
        }
    }
    
    if (needsUpdate) {
        console.log("Initializing/Fixing mock data...");
        mockUsers.forEach(user => {
            Store.createUser(user);
        });
        console.log("Mock data initialized.");
    }
}

// Run on script load
initializeMockData();
