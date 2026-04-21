🎓 SkillSwap: Peer-to-Peer Knowledge Exchange
Learn Anything. Teach Anyone. A Real-Time Educational Economy.

SkillSwap is a real-time, peer-to-peer web application designed to democratize learning among university students. By completely removing cash from the educational equation, SkillSwap utilizes a custom Virtual Token Economy to allow students to trade their existing skills (e.g., Python, Graphic Design, Spanish) for the skills they want to learn.

Matches are connected instantly via a custom-routed WebRTC video engine, allowing for frictionless, immediate mentorship.

🚀 The Core Engineering & Features
1. The Virtual Token Economy (Escrow System)
Cashless Ecosystem: New users are automatically granted a 100 🪙 Sign-Up Bonus.

Fixed Pricing: Booking a 1-on-1 live video session costs exactly 1 Credit.

Database Ledger Syncing: When a call is connected, the JavaScript engine utilizes Firebase updateDoc() to permanently deduct 1 coin from the caller's cloud file and credit 1 coin to the receiver's file, creating a secure, self-sustaining economy.

2. Algorithmic Video Routing (WebRTC)
Jitsi Meet API Integration: Embeds a high-fidelity video conferencing engine directly into the browser.

Secret Handshake Algorithm: To connect two users instantly without waiting in a lobby, the engine mathematically takes both users' unique database IDs, sorts them alphabetically, and merges them. This guarantees the generation of an identical, highly secure WebRTC room string for both clients regardless of who initiates the call.

3. Real-Time Call Signaling
Solves the "Blind Call" problem using Firestore's real-time listeners.

When a user initiates a call, Firebase instantly updates the receiver's database node with an incomingCall object.

This triggers an asynchronous "Ringing Overlay" on the receiver's screen, allowing them to Answer (which completes the Escrow transfer and joins the room) or Decline (which instantly refunds the caller's locked credit).

4. Enterprise-Grade Security (Role-Based Access)
Features a "Double Padlock" security system for database manipulation.

Padlock 1 (UI Level): The system forcefully re-renders the DOM upon authentication. If the active currentUser.email does not strictly match the ADMIN_EMAILS array, administrative UI elements (like Delete buttons) are completely stripped from the HTML.

Padlock 2 (Database Level): Even if the UI is manipulated via DevTools, the deleteProfile() function independently verifies the Admin email array before transmitting the delete command to Firebase.

5. Dynamic Reputation System
Post-Call Ratings: Upon hanging up, users are prompted to rate their mentor from 1 to 5 stars.

Real-Time Math: The system stores totalStars and ratingCount in the NoSQL database, dynamically calculating and rendering the average rating (e.g., ⭐ 4.8 / 5.0) on the UI globally.

🛠️ The Technology Stack
Frontend Architecture:

Pure Vanilla JavaScript (ES6+ Modules) for ultra-fast, lightweight execution.

HTML5 & CSS3 utilizing modern UI/UX principles (Glassmorphism, CSS Grid layouts, Neumorphic shadows).

Single Page Application (SPA): Custom gated navigation logic prevents full page reloads, making the app feel native and instantaneous.

Backend & Cloud Services:

Google Firebase (Firestore): A NoSQL, real-time cloud database to handle user authentication, wallet ledgers, and live call signaling.

DiceBear REST API: Dynamically generates unique, colorful SVG character avatars based on a cryptographic seed derived from the user's studentName, eliminating the need for heavy image hosting.

Hosting & Deployment:

Hosted globally on the Netlify Edge CDN utilizing Continuous Deployment architecture.

⚙️ Installation & Local Setup
Because SkillSwap relies on a serverless architecture, local setup is incredibly frictionless. You do not need to install Node.js or run a local server environment.

Clone the Repository:

Bash
git clone https://github.com/YourUsername/SkillSwap-App.git
Open the Project:
Navigate into the directory and open index.html directly in any modern browser (Chrome, Edge, Firefox).
Note: For the best development experience, use the "Live Server" extension in VS Code to prevent CORS warnings.

Admin Configuration:
To gain God-Mode access (ability to delete profiles), open app.js and add your exact Google email to the vault array:

JavaScript
const ADMIN_EMAILS = [
    "your.email@gmail.com", 
    "partner.email@university.edu"
];
🔮 Future Scope & Roadmap
While the core engine is fully operational for production environments, the following features are slated for Phase 2:

Group Masterclasses: Upgrading the WebRTC engine to support 1-to-many lectures, allowing mentors to charge 5 credits per attendee.

AI-Powered Matching: Implementing a machine learning algorithm to automatically suggest the best mentors based on a student's past learning history and search queries.

FCM Push Notifications: Integrating Firebase Cloud Messaging Service Workers to ring a user's physical device even when the browser is fully closed.