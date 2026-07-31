// ===========================
// GET ELEMENTS
// ===========================

const loginBox = document.getElementById("loginBox");
const registerBox = document.getElementById("registerBox");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const loginEye = document.getElementById("loginEye");
const registerEye = document.getElementById("registerEye");
const confirmEye = document.getElementById("confirmEye");

const loginPassword = document.getElementById("loginPassword");
const registerPassword = document.getElementById("registerPassword");
const confirmPassword = document.getElementById("confirmPassword");
const rememberCheckbox = document.getElementById("rememberCheckbox");
const forgotPasswordLink = document.getElementById("forgotPasswordLink");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const forgotForm = document.getElementById("forgotForm");
const forgotBox = document.getElementById("forgotBox");
const forgotEmail = document.getElementById("forgotEmail");
const sendResetCodeBtn = document.getElementById("sendResetCodeBtn");
const codeStep = document.getElementById("codeStep");
const passwordStep = document.getElementById("passwordStep");
const resetCodeInput = document.getElementById("resetCodeInput");
const newPassword = document.getElementById("newPassword");
const confirmNewPassword = document.getElementById("confirmNewPassword");
const verifyResetCodeBtn = document.getElementById("verifyResetCodeBtn");
const confirmResetBtn = document.getElementById("confirmResetBtn");
const backToLogin = document.getElementById("backToLogin");
const resetTimerMessage = document.getElementById("resetTimerMessage");
let resendTimerId = null;

function generateResetCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function saveResetCode(email, code) {
    localStorage.setItem('empathResetCode', JSON.stringify({
        email,
        code,
        created: Date.now()
    }));
}

function getSavedResetCode() {
    const raw = localStorage.getItem('empathResetCode');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (err) { return null; }
}

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('empathUser')) || null;
    } catch (error) {
        return null;
    }
}

function getStoredUsers() {
    try {
        const storedUsers = JSON.parse(localStorage.getItem('empathUsers'));
        if (Array.isArray(storedUsers)) return storedUsers;

        const legacyUser = getStoredUser();
        return legacyUser ? [legacyUser] : [];
    } catch (error) {
        return [];
    }
}

function saveStoredUsers(users) {
    localStorage.setItem('empathUsers', JSON.stringify(users));
}

function findUserByEmail(email) {
    const normalizedEmail = normalizeEmail(email);
    return getStoredUsers().find(user => normalizeEmail(user.email) === normalizedEmail) || null;
}

function sendResetEmail(email, code) {
    // Email sending is not supported in-app; remain on this tab and show the code after the timer.
    console.log(`Reset code for ${email}: ${code}`);
}

function showForgotPassword() {
    if (resendTimerId) {
        clearInterval(resendTimerId);
        resendTimerId = null;
    }
    loginBox.classList.remove('active');
    registerBox.classList.remove('active');
    forgotBox.classList.add('active');
    codeStep.style.display = 'none';
    passwordStep.style.display = 'none';
    forgotEmail.closest('.input-group').style.display = 'block';
    sendResetCodeBtn.style.display = 'block';
    sendResetCodeBtn.disabled = false;
    sendResetCodeBtn.textContent = 'Send Reset Code';
    resetTimerMessage.style.display = 'none';
    forgotEmail.value = '';
    resetCodeInput.value = '';
    newPassword.value = '';
    confirmNewPassword.value = '';
}

function showLoginPanel() {
    forgotBox.classList.remove('active');
    registerBox.classList.remove('active');
    loginBox.classList.add('active');
}

function clearRegisterFields() {
    registerForm.reset();
    document.getElementById('fullname').value = '';
    document.getElementById('registerEmail').value = '';
    registerPassword.value = '';
    confirmPassword.value = '';
}

// ===========================
// SWITCH LOGIN / REGISTER
// ===========================

showRegister.addEventListener("click", () => {
    loginBox.classList.remove("active");
    clearRegisterFields();
    registerBox.classList.add("active");
});

showLogin.addEventListener("click", () => {
    registerBox.classList.remove("active");
    loginBox.classList.add("active");
});

loginBox.classList.add("active");
registerBox.classList.remove("active");

// ===========================
// SHOW / HIDE PASSWORD
// ===========================

loginEye.addEventListener("click", () => {

    if(loginPassword.type === "password"){

        loginPassword.type = "text";
        loginEye.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';

    }else{

        loginPassword.type = "password";
        loginEye.innerHTML = '<i class="fa-solid fa-eye"></i>';

    }

});

registerEye.addEventListener("click", () => {

    if(registerPassword.type === "password"){

        registerPassword.type = "text";
        registerEye.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';

    }else{

        registerPassword.type = "password";
        registerEye.innerHTML = '<i class="fa-solid fa-eye"></i>';

    }

});

if (confirmEye) {
    confirmEye.addEventListener("click", () => {
        if(confirmPassword.type === "password"){
            confirmPassword.type = "text";
            confirmEye.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
        } else {
            confirmPassword.type = "password";
            confirmEye.innerHTML = '<i class="fa-solid fa-eye"></i>';
        }
    });
}

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", (e) => {
        e.preventDefault();
        showForgotPassword();
    });
}

if (sendResetCodeBtn) {
    sendResetCodeBtn.addEventListener('click', () => {
        const email = forgotEmail.value.trim();
        const user = findUserByEmail(email);

        if (!email) {
            alert('Please enter your registered email address.');
            return;
        }

        if (!user || normalizeEmail(user.email) !== normalizeEmail(email)) {
            alert('No matching account was found for that email. Please check your registered email and try again.');
            return;
        }

        const resetCode = generateResetCode();
        saveResetCode(email, resetCode);
        sendResetEmail(email, resetCode);

        alert('The reset code has been sent. Enter it when it arrives.');
        codeStep.style.display = 'block';
        resetTimerMessage.style.display = 'none';
        sendResetCodeBtn.disabled = true;
        sendResetCodeBtn.textContent = 'Resend available in 40s';

        let countdown = 40;
        let codeRevealTimer = 20;
        if (resendTimerId) {
            clearInterval(resendTimerId);
        }

        resendTimerId = setInterval(() => {
            countdown -= 1;
            codeRevealTimer -= 1;

            if (codeRevealTimer === 0) {
                resetTimerMessage.textContent = `Your reset code is: ${resetCode}. Enter it above and verify it.`;
                alert(`Your reset code is: ${resetCode}. Enter it in the reset code field.`);
            }

            if (countdown <= 0) {
                clearInterval(resendTimerId);
                resendTimerId = null;
                sendResetCodeBtn.disabled = false;
                sendResetCodeBtn.textContent = 'Resend Code';
            } else {
                sendResetCodeBtn.textContent = `Resend available in ${countdown}s`;
            }
        }, 1000);
    });
}

if (verifyResetCodeBtn) {
    verifyResetCodeBtn.addEventListener('click', () => {
        const codeInput = resetCodeInput.value.trim();
        const saved = getSavedResetCode();

        if (!saved || normalizeEmail(saved.email) !== normalizeEmail(forgotEmail.value)) {
            alert('Please request a new reset code first.');
            return;
        }

        if (!codeInput) {
            alert('Please enter the reset code sent to your email.');
            return;
        }

        if (saved.code !== codeInput) {
            alert('The code you entered is incorrect. Please check your email and try again.');
            return;
        }

        newPassword.value = '';
        confirmNewPassword.value = '';
        codeStep.style.display = 'none';
        passwordStep.style.display = 'block';
        forgotEmail.closest('.input-group').style.display = 'none';
        sendResetCodeBtn.style.display = 'none';
        resetTimerMessage.style.display = 'none';
    });
}

if (confirmResetBtn) {
    confirmResetBtn.addEventListener('click', () => {
        const newPass = newPassword.value;
        const confirmPass = confirmNewPassword.value;
        const saved = getSavedResetCode();

        if (!saved) {
            alert('No reset code was found. Please request a new code.');
            return;
        }

        if (normalizeEmail(saved.email) !== normalizeEmail(forgotEmail.value)) {
            alert('The reset code does not match this email. Please request a new code.');
            return;
        }

        if (!newPass || !confirmPass) {
            alert('Please enter your new password and confirm it.');
            return;
        }

        if (newPass !== confirmPass) {
            alert('Passwords do not match. Please try again.');
            return;
        }

        const user = findUserByEmail(saved.email);
        if (!user) {
            alert('The reset code does not match the current user. Please request a new code.');
            return;
        }

        user.password = newPass;
        localStorage.setItem('empathUser', JSON.stringify(user));
        localStorage.removeItem('empathResetCode');
        alert('Password successfully reset. You can now log in with your new password.');
        showLoginPanel();
    });
}

if (backToLogin) {
    backToLogin.addEventListener('click', showLoginPanel);
}

// ===========================
// REGISTER
// ===========================

registerForm.addEventListener("submit", function(e){

    e.preventDefault();

    const fullname = document.getElementById("fullname").value.trim();
    const email = normalizeEmail(document.getElementById("registerEmail").value);
    const password = document.getElementById("registerPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if(password !== confirm){

        alert("Passwords do not match!");
        return;

    }

    const user = {

        fullname,
        email,
        password

    };

    const existingUser = findUserByEmail(email);
    if (existingUser) {
        alert("This email already has an account. Please log in instead.");
        registerBox.classList.remove("active");
        loginBox.classList.add("active");
        loginForm.reset();
        return;
    }

    const users = getStoredUsers();
    users.push(user);
    saveStoredUsers(users);
    localStorage.setItem("empathUser", JSON.stringify(user));

    alert("Registration Successful!");

    registerForm.reset();

    setTimeout(() => {
        registerBox.classList.remove("active");
        loginBox.classList.add("active");
    }, 250);

});

// ===========================
// LOGIN
// ===========================

loginForm.addEventListener("submit", function(e){

    e.preventDefault();

    const email = normalizeEmail(document.getElementById("loginEmail").value);
    const password = document.getElementById("loginPassword").value;

    const user = findUserByEmail(email);

    if(user == null){

        alert("No account found. Please register first.");
        return;

    }

    if(normalizeEmail(user.email) === email && password === user.password){

        localStorage.setItem("empathLoggedIn", "true");
        if (rememberCheckbox && rememberCheckbox.checked) {
            localStorage.setItem("empathRemember", "true");
            localStorage.setItem("empathRememberEmail", email);
        } else {
            localStorage.removeItem("empathRemember");
            localStorage.removeItem("empathRememberEmail");
        }
        alert("Login Successful!");

        // Redirect to Dashboard
        window.location.href = "index.html";

    }else{

        alert("Incorrect Email or Password.");

    }

});

// ===========================
// AUTO FILL EMAIL
// ===========================

window.onload = function(){

    loginForm.reset();
    clearRegisterFields();
    if (rememberCheckbox) rememberCheckbox.checked = false;

    registerBox.classList.remove("active");
    loginBox.classList.add("active");

};

window.addEventListener('pageshow', () => {
    clearRegisterFields();
});