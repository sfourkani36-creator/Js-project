import AssetConfig from '../config/AssetConfig.js';

const selectSound = new Audio(AssetConfig.audio.menuSelect);
const cursorSound = new Audio(AssetConfig.audio.menuCursor);

function playSelect() {
    selectSound.currentTime = 0;
    selectSound.play().catch(() => {});
}

function playCursor() {
    cursorSound.currentTime = 0;
    cursorSound.play().catch(() => {});
}

window.showForm = function(type) {
    playCursor();
    const loginForm = document.getElementById('log');
    const signupForm = document.getElementById('sign');
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');

    if (type === 'login') {
        loginForm.style.display = 'flex';
        signupForm.style.display = 'none';
        loginTab.classList.add('active-tab');
        signupTab.classList.remove('active-tab');
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'flex';
        signupTab.classList.add('active-tab');
        loginTab.classList.remove('active-tab');
    }
}

window.onload = () => {
    window.showForm('login');
};

const logmail = document.getElementById('loginEmail');
const logpassword = document.getElementById('loginPassword');
const logbtn = document.getElementById('log');
const signusername = document.getElementById('signupUsername');
const signemail = document.getElementById('signupEmail');
const signpassword = document.getElementById('signupPassword');
const signconfirm = document.getElementById('signupConfirm');
const signbtn = document.getElementById('sign');

logbtn.addEventListener('submit',login)
signbtn.addEventListener('submit',signup)

async function login(e){
    e.preventDefault();
   if(!logmail.value || !logpassword.value){
    alert("Please fill all fields")
    return
   }
   playSelect();
   fetch("http://localhost:3000/api/auth/login", 
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: logmail.value,
            password: logpassword.value
        })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success){
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('playerId', data.user.id);
            setTimeout(() => {
                window.location.href = 'mainmenu.html';
            }, 500);
        } else {
            alert(data.message || "Login failed");
        }
    })
    .catch(err => {
        console.error("Error during login:", err);
        alert("An error occurred during login. Please try again.");
    }); 
}

async function signup(e){
    e.preventDefault();
   if(!signusername.value || !signemail.value || !signpassword.value || !signconfirm.value){
    alert("Please fill all fields")
    return
   }
   if(signpassword.value !== signconfirm.value){
    alert("Passwords do not match")
    return
   }
   playSelect();
  fetch("http://localhost:3000/api/auth/signup", 
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: signusername.value,
            email: signemail.value,
            password: signpassword.value
        })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success){
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('playerId', data.user.id);
            setTimeout(() => {
                window.location.href = 'mainmenu.html';
            }, 500);
        } else {
            alert(data.message || "Signup failed");
        }
    })
    .catch(err => {
        console.error("Error during signup:", err);
        alert("An error occurred during signup. Please try again.");
    });
}
   