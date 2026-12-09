
const USERS_KEY = "demoRegisteredUsers";
const CURRENT_USER_KEY = "demoCurrentUser";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  } catch {
    return {};
  }
}

async function hashPassword(password) {
  if (!window.crypto || !crypto.subtle) {
    throw new Error("Secure password hashing is unavailable. Open this project using VS Code Live Server or localhost.");
  }
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

const registrationForm = document.getElementById("registrationForm");
if (registrationForm) {
  registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("registrationMessage");
    const data = new FormData(registrationForm);
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    const confirmPassword = String(data.get("confirmPassword"));

    if (password !== confirmPassword) {
      message.textContent = "Passwords do not match.";
      message.className = "message error";
      return;
    }

    const users = readUsers();
    if (users[email]) {
      message.textContent = "This email is already registered. Please log in.";
      message.className = "message error";
      return;
    }

    try {
      const user = {
        fullName: String(data.get("fullName")).trim(),
        dob: String(data.get("dob")),
        gender: String(data.get("gender")),
        email,
        phone: String(data.get("phone")).trim(),
        address: String(data.get("address")).trim(),
        city: String(data.get("city")).trim(),
        state: String(data.get("state")).trim(),
        pin: String(data.get("pin")).trim(),
        passwordHash: await hashPassword(password)
      };

      users[email] = user;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      message.textContent = "Registration successful! Redirecting to login...";
      message.className = "message success";
      registrationForm.reset();
      setTimeout(() => { window.location.href = "index.html"; }, 900);
    } catch (error) {
      message.textContent = error.message || "Could not save registration details.";
      message.className = "message error";
    }
  });
}
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("loginMessage");
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const user = readUsers()[email];

    try {
      if (!user || user.passwordHash !== await hashPassword(password)) {
        message.textContent = "Invalid email or password.";
        message.className = "message error";
        return;
      }
      
      // FIX: Save the entire user object as JSON under "currentUser"
      sessionStorage.setItem("currentUser", JSON.stringify(user)); 
      
      // Redirect to shop
      window.location.href = "shop.html";
      
    } catch (error) {
      message.textContent = error.message || "Login could not be completed.";
      message.className = "message error";
    }
  });
}
const dashboardDetails = document.getElementById("dashboardDetails");
if (dashboardDetails) {
  const currentEmail = sessionStorage.getItem(CURRENT_USER_KEY);
  const user = currentEmail ? readUsers()[currentEmail] : null;
  if (!user) {
    window.location.href = "index.html";
  } else {
    const fields = [
      ["Full Name", user.fullName], ["Date of Birth", user.dob],
      ["Gender", user.gender], ["Email", user.email], ["Phone", user.phone],
      ["Address", user.address], ["City", user.city],
      ["State", user.state], ["PIN Code", user.pin]
    ];
    dashboardDetails.replaceChildren();
    for (const [label, value] of fields) {
      const row = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      row.append(strong, document.createTextNode(value || ""));
      dashboardDetails.appendChild(row);
    }
  }
}

const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "index.html";
  });
}
