import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- FIREBASE SETUP ---
const firebaseConfig = {
    apiKey: "AIzaSyAw6imAM9Lew9sfgzSIZh8jvjYN1dWb8uw", 
    authDomain: "elite-ae7cd.firebaseapp.com",
    projectId: "elite-ae7cd",
    storageBucket: "elite-ae7cd.firebasestorage.app",
    messagingSenderId:"571437620230",
    appId: "1:571437620230:web:3d25b8f018d1a182283787",
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const profilesRef = collection(db, "profiles");

window.currentUser = null; 
let directory = []; 

// 🚀 THE ADMIN VAULT
const ADMIN_EMAILS = [
    "mrunknown201@gmail.com", 
    "mrunknowndas201@gmail.com"
];

// --- TOAST NOTIFICATION ENGINE ---
window.showToast = function(message, type = "success") {
    const toast = document.getElementById("toast");
    if (toast) {
        toast.innerText = message;
        toast.className = `toast ${type}`;
        setTimeout(() => {
            toast.className = "toast hidden";
        }, 3000);
    } else {
        alert(message);
    }
};

// --- 1. SPA GATED NAVIGATION LOGIC ---
const pageHome = document.getElementById("home-section");
const pageLogin = document.getElementById("login-section");
const pageDashboard = document.getElementById("dashboard-section"); 
const pageDirectory = document.getElementById("directory-section"); 
const pageContact = document.getElementById("contact-section"); 

const navHome = document.getElementById("nav-home");
const navLogin = document.getElementById("nav-login");
const navDirectory = document.getElementById("nav-directory");
const navContact = document.getElementById("nav-contact"); 

function navigateTo(page) {
    pageHome?.classList.add("hidden");
    pageLogin?.classList.add("hidden");
    pageDashboard?.classList.add("hidden");
    pageDirectory?.classList.add("hidden");
    pageContact?.classList.add("hidden"); 
    
    navHome?.classList.remove("active");
    navLogin?.classList.remove("active");
    navDirectory?.classList.remove("active");
    navContact?.classList.remove("active"); 

    if (page === 'home') { 
        pageHome?.classList.remove("hidden"); 
        navHome?.classList.add("active"); 
        
    } else if (page === 'login') { 
        if (window.currentUser) {
            pageDashboard?.classList.remove("hidden");
            document.getElementById("user-dashboard")?.classList.remove("hidden");
        } else {
            pageLogin?.classList.remove("hidden"); 
        }
        navLogin?.classList.add("active"); 
        
    } else if (page === 'dashboard') {
        pageDashboard?.classList.remove("hidden");
        navLogin?.classList.add("active"); 
        document.getElementById("user-dashboard")?.classList.remove("hidden");
        
    } else if (page === 'directory') { 
        if (!window.currentUser) {
            showToast("🔒 Please log in or sign up first!", "error");
            pageLogin?.classList.remove("hidden"); 
            navLogin?.classList.add("active"); 
            return;
        }
        pageDirectory?.classList.remove("hidden"); 
        navDirectory?.classList.add("active"); 
        
    } else if (page === 'contact') { 
        pageContact?.classList.remove("hidden"); 
        navContact?.classList.add("active"); 
    }
}

navHome?.addEventListener("click", () => navigateTo('home'));
navLogin?.addEventListener("click", () => navigateTo('login'));
navDirectory?.addEventListener("click", () => navigateTo('directory'));
navContact?.addEventListener("click", () => navigateTo('contact')); 

document.getElementById("btn-start-browsing")?.addEventListener("click", () => {
    navigateTo('directory');
});

navigateTo('home');


// --- 2. AUTH HUB: SIGN UP, LOG IN & WALLET ---
const tabLogin = document.getElementById("tab-login");
const tabSignup = document.getElementById("tab-signup");
const boxLogin = document.getElementById("login-box");
const boxSignup = document.getElementById("signup-box");

if (tabLogin && tabSignup) {
    tabLogin.addEventListener("click", (e) => {
        e.preventDefault();
        boxLogin?.classList.remove("hidden");
        boxSignup?.classList.add("hidden");
        tabLogin.style.color = "#3498db";
        tabLogin.style.borderBottom = "3px solid #3498db";
        tabSignup.style.color = "#7f8c8d";
        tabSignup.style.borderBottom = "3px solid transparent";
    });

    tabSignup.addEventListener("click", (e) => {
        e.preventDefault();
        boxSignup?.classList.remove("hidden");
        boxLogin?.classList.add("hidden");
        tabSignup.style.color = "#3498db";
        tabSignup.style.borderBottom = "3px solid #3498db";
        tabLogin.style.color = "#7f8c8d";
        tabLogin.style.borderBottom = "3px solid transparent";
    });
}

// Sign Up Logic
const addBtn = document.getElementById("add-profile-btn");
if (addBtn) {
    addBtn.addEventListener("click", async function(e) {
        e.preventDefault(); 
        const name = document.getElementById("student-name").value.trim();
        const email = document.getElementById("student-email").value.trim(); 
        const teach = document.getElementById("skill-teach").value.trim();
        const learn = document.getElementById("skill-learn").value.trim();

        if (name === "" || email === "" || teach === "" || learn === "") {
            showToast("Please fill out all the boxes first!", "error");
            return; 
        }

        let isDuplicate = false;
        for (let i = 0; i < directory.length; i++) {
            if (directory[i].studentEmail && directory[i].studentEmail.toLowerCase().trim() === email.toLowerCase()) {
                isDuplicate = true;
                break; 
            }
        }

        if (isDuplicate) {
            showToast(`Hold up! The email ${email} is already in the database!`, "error");
            return; 
        }

        let newUser = {
            studentName: name,
            studentEmail: email, 
            canTeach: teach,
            wantsToLearn: learn,
            credits: 100,        
            lockedCredits: 0, 
            totalStars: 0,      // 🚀 RATING: New field for math
            ratingCount: 0,     // 🚀 RATING: New field to count how many reviews
            timestamp: new Date() 
        };

        let docRef = await addDoc(profilesRef, newUser);
        newUser.id = docRef.id; 

        document.getElementById("student-name").value = "";
        document.getElementById("student-email").value = ""; 
        document.getElementById("skill-teach").value = "";
        document.getElementById("skill-learn").value = "";
        
        window.currentUser = newUser; 
        document.getElementById("welcome-text").innerText = `Welcome, ${newUser.studentName}!`;
        document.getElementById("wallet-balance").innerText = `${newUser.credits} 🪙`;

        showToast("🎉 Sign up successful! Your profile is live.", "success");
        window.renderDirectory(); 
        navigateTo('dashboard'); 
    });
}

// Log In Logic
const loginBtn = document.getElementById("login-btn");
if (loginBtn) {
    loginBtn.addEventListener("click", (e) => {
        e.preventDefault(); 
        let emailInput = document.getElementById("login-email").value.toLowerCase().trim();
        
        if (emailInput === "") {
            showToast("Please enter an email address!", "error");
            return;
        }

        let foundUser = directory.find(profile => profile.studentEmail && profile.studentEmail.toLowerCase() === emailInput);
        
        if (foundUser) {
            window.currentUser = foundUser; 
            document.getElementById("welcome-text").innerText = `Welcome back, ${foundUser.studentName}!`;
            document.getElementById("wallet-balance").innerText = `${foundUser.credits} 🪙`;
            
            showToast("✅ Logged in successfully!", "success");
            window.renderDirectory(); 
            navigateTo('dashboard'); 
        } else {
            showToast("❌ No profile found with that email. Sign up!", "error");
        }
    });
}

// Log Out Logic
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.currentUser = null;
        document.getElementById("login-email").value = "";
        
        showToast("You have been successfully logged out.", "info");
        window.renderDirectory(); 
        navigateTo('home'); 
    });
}


// --- 3. THE SECURE DELETE FUNCTION ---
window.deleteProfile = async function(id) {
    let activeEmail = window.currentUser && window.currentUser.studentEmail ? window.currentUser.studentEmail.toLowerCase().trim() : "";
    
    if (!ADMIN_EMAILS.includes(activeEmail)) {
        showToast("🚨 SECURITY ALERT: Only Admins can delete profiles!", "error");
        return;
    }

    let confirmDelete = confirm("⚠️ ADMIN COMMAND: Permanently delete this profile from the database?");
    if (!confirmDelete) return;

    await deleteDoc(doc(db, "profiles", id));
    showToast("✅ Profile securely deleted.", "success");
}


// --- 4. SECURE UI RENDERING ---
window.renderDirectory = function() {
    const displayArea = document.getElementById("profiles-list");
    if (!displayArea) return;
    
    displayArea.innerHTML = ""; 

    let activeEmail = window.currentUser && window.currentUser.studentEmail ? window.currentUser.studentEmail.toLowerCase().trim() : "";
    let isCurrentUserAdmin = ADMIN_EMAILS.includes(activeEmail);

    for (let i = 0; i < directory.length; i++) {
        let profile = directory[i];
        let matchFound = false;
        
        for (let j = 0; j < directory.length; j++) {
            if (i !== j) {
                let otherPersonTeaching = directory[j].canTeach.toLowerCase();
                let whatIWant = profile.wantsToLearn.toLowerCase().trim();
                if (whatIWant !== "" && otherPersonTeaching.includes(whatIWant)) {
                    matchFound = true;
                }
            }
        }

        let badgeHTML = matchFound ? `<span class="match-badge" style="background: #f1c40f; padding: 5px; border-radius: 5px; font-weight: bold;">🔥 Match Found!</span>` : "";
        let emailSubject = encodeURIComponent(`Skill Swap: Let's trade ${profile.wantsToLearn} for ${profile.canTeach}!`);
        
        let isMyCard = window.currentUser && window.currentUser.id === profile.id;
        if (isMyCard) continue; 

        let deleteButtonHTML = isCurrentUserAdmin 
            ? `<button onclick="deleteProfile('${profile.id}')" style="margin-top: 10px; width: 100%; padding: 8px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">🗑️ Delete Profile (Admin)</button>` 
            : ``; 

        let avatarURL = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profile.studentName)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

        // 🚀 RATING LOGIC: Calculate the average stars
        let currentTotalStars = profile.totalStars || 0;
        let currentRatingCount = profile.ratingCount || 0;
        
        let starDisplay = "";
        if (currentRatingCount === 0) {
            starDisplay = `🌟 New Mentor`; // If they have no ratings yet
        } else {
            let avgRating = (currentTotalStars / currentRatingCount).toFixed(1);
            starDisplay = `⭐ ${avgRating} / 5.0 (${currentRatingCount} reviews)`;
        }

        let cardHTML = `
            <div class="profile-card" data-teach="${profile.canTeach.toLowerCase()}" data-learn="${profile.wantsToLearn.toLowerCase()}" style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <div style="text-align: center;">
                    <img src="${avatarURL}" alt="Avatar" style="width: 80px; height: 80px; border-radius: 50%; margin-bottom: 5px; border: 3px solid var(--primary); padding: 2px;">
                </div>
                <h3 style="margin-top: 0; text-align: center;">${profile.studentName}</h3>
                
                <p style="text-align: center; color: #f39c12; font-weight: bold; margin-top: -5px; font-size: 0.9rem;">${starDisplay}</p>

                <p style="margin-top: 10px;"><strong>Can Teach:</strong> ${profile.canTeach}</p>
                <p><strong>Wants to Learn:</strong> ${profile.wantsToLearn}</p>
                <p class="wallet-badge" style="background: #e8f5e9; color: #2e7d32; padding: 5px 10px; border-radius: 5px; display: inline-block; margin-top: 10px;"><strong>Wallet:</strong> ${profile.credits} 🪙</p>
                
                <div style="display: flex; gap: 10px; margin-top: 15px;">
                    <a href="https://mail.google.com/mail/?view=cm&fs=1&to=${profile.studentEmail}&su=${emailSubject}" target="_blank" class="action-btn" style="flex: 1; text-align: center; background: #3498db; color: white; text-decoration: none; padding: 10px; border-radius: 5px;">✉️ Email</a>
                    <button class="action-btn" onclick="triggerEscrow('${profile.id}', '${profile.studentName}')" style="flex: 1; background: #9b59b6; color: white; border: none; border-radius: 5px; cursor: pointer;">📹 Book Call</button>
                </div>
                
                ${deleteButtonHTML}
                
                <div style="margin-top: 15px; text-align: center;">${badgeHTML}</div>
            </div>
        `;
        displayArea.innerHTML += cardHTML;
    }
    
    if (window.runSearch) window.runSearch();
};

onSnapshot(profilesRef, (snapshot) => {
    directory = []; 
    const loadingSpinner = document.getElementById("loading-spinner");
    if (loadingSpinner) loadingSpinner.style.display = "none";

    snapshot.forEach((docSnap) => {
        let profile = docSnap.data();
        profile.id = docSnap.id; 
        directory.push(profile);
    });

    window.renderDirectory(); 
});


// --- 5. ONE-AT-A-TIME SEARCH LOGIC ---
window.runSearch = function() {
    let learnQuery = document.getElementById("search-learn")?.value.toLowerCase() || "";
    let teachQuery = document.getElementById("search-teach")?.value.toLowerCase() || "";
    let allCards = document.querySelectorAll(".profile-card");
    
    allCards.forEach(card => {
        let cardCanTeach = card.getAttribute("data-teach")?.toLowerCase() || "";
        let cardWantsToLearn = card.getAttribute("data-learn")?.toLowerCase() || "";
        
        let matchesLearn = learnQuery === "" || cardCanTeach.includes(learnQuery);
        let matchesTeach = teachQuery === "" || cardWantsToLearn.includes(teachQuery);
        
        if (matchesLearn && matchesTeach) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
};
window.runAdvancedSearch = window.runSearch;

const learnBox = document.getElementById("search-learn");
const teachBox = document.getElementById("search-teach");
const searchBtn = document.getElementById("search-btn");

if (learnBox) {
    learnBox.addEventListener("input", () => {
        if (teachBox) teachBox.value = ""; 
        window.runSearch();
    });
}

if (teachBox) {
    teachBox.addEventListener("input", () => {
        if (learnBox) learnBox.value = ""; 
        window.runSearch();
    });
}

if (searchBtn) searchBtn.addEventListener("click", window.runSearch);


// --- 6. THE VIDEO CALL ENGINE ---
window.triggerEscrow = async function(targetId, targetName) {
    if (!window.currentUser) {
        showToast("🔒 Please log in first!", "error");
        return;
    }
    
    if (window.currentUser.credits < 1) {
        showToast("❌ You need at least 1 🪙 to book a call.", "error");
        return;
    }

    let confirmCall = confirm(`Lock 1 Credit to call ${targetName}?`);
    if (!confirmCall) return;

    window.currentUser.credits -= 1;
    let walletDisplay = document.getElementById("wallet-balance");
    if (walletDisplay) walletDisplay.innerText = `${window.currentUser.credits} 🪙`;

    await updateDoc(doc(db, "profiles", window.currentUser.id), {
        credits: window.currentUser.credits
    });

    let targetUser = directory.find(p => p.id === targetId);
    if (targetUser) {
        await updateDoc(doc(db, "profiles", targetId), {
            credits: targetUser.credits + 1
        });
    }

    // 🚀 RATING: Save who we are calling so we know who to rate later!
    window.currentCallTargetId = targetId;
    window.currentCallTargetName = targetName;

    showToast("Escrow Locked: 1 Credit transferred!", "info");

    let overlay = document.getElementById("video-overlay");
    let container = document.getElementById("video-container");
    
    if (overlay) overlay.classList.remove("hidden");
    if (container) container.innerHTML = ""; 

    let roomMembers = [window.currentUser.id, targetId].sort();
    let safeRoomId = (roomMembers[0] + roomMembers[1]).replace(/[^a-zA-Z0-9]/g, "");
    let sharedRoomName = 'SkillSwapRoom' + safeRoomId;

    if (window.JitsiMeetExternalAPI) {
        window.callFrame = new window.JitsiMeetExternalAPI('meet.jit.si', {
            roomName: sharedRoomName,
            parentNode: container,
            width: '100%',
            height: '100%',
            userInfo: {
                displayName: window.currentUser.studentName 
            },
            configOverwrite: {
                prejoinPageEnabled: false, 
                requireDisplayName: false
            }
        });
    } else {
        showToast("Video engine not loaded.", "error");
    }
};

// End Call Logic
let endBtn = document.getElementById("end-call-btn");
if (endBtn) {
    endBtn.addEventListener("click", async () => {
        showToast("✅ Session complete! Escrow released.", "success");
        
        if (window.callFrame) {
            window.callFrame.dispose();
            window.callFrame = null;
        }
        
        let overlay = document.getElementById("video-overlay");
        if (overlay) {
            overlay.classList.add("hidden");
        }

        // 🚀 THE POST-CALL RATING PROMPT
        if (window.currentCallTargetId) {
            let userRating = prompt(`How many stars (1 to 5) would you give ${window.currentCallTargetName} for this session?`, "5");
            let numRating = parseInt(userRating);

            if (!isNaN(numRating) && numRating >= 1 && numRating <= 5) {
                // Find target user in our local array to get their current stats
                let targetUser = directory.find(p => p.id === window.currentCallTargetId);
                if (targetUser) {
                    let currentTotal = targetUser.totalStars || 0;
                    let currentCount = targetUser.ratingCount || 0;

                    // Push the new rating to Firebase!
                    await updateDoc(doc(db, "profiles", window.currentCallTargetId), {
                        totalStars: currentTotal + numRating,
                        ratingCount: currentCount + 1
                    });
                    showToast(`Thank you! You rated ${window.currentCallTargetName} ${numRating} stars.`, "success");
                }
            } else if (userRating !== null) {
                showToast("Invalid rating. Must be between 1 and 5.", "error");
            }
            
            // Clear the temporary memory
            window.currentCallTargetId = null;
            window.currentCallTargetName = null;
        }
    });
}
