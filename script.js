let token = localStorage.getItem("token") || "";

/* =======================
   REGISTER
======================= */
function register() {
    fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("regUser").value,
            password: document.getElementById("regPass").value
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;
    });
}

/* =======================
   LOGIN
======================= */
function login() {
    fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("loginUser").value,
            password: document.getElementById("loginPass").value
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;

        token = data.token;

        localStorage.setItem("token", token);

        loadChildren();
    });
}

/* =======================
   LOGOUT
======================= */
function logout() {
    localStorage.removeItem("token");
    token = "";
    document.getElementById("children-list").innerHTML = "";
    document.getElementById("message").innerText = "Logged out";
}

/* =======================
   LOAD CHILDREN
======================= */
function loadChildren() {
    fetch("http://localhost:5000/api/children", {
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    .then(res => res.json())
    .then(children => {
        const container = document.getElementById("children-list");
        container.innerHTML = "";

        let totalFees = 0;
        let supportedCount = 0;

        children.forEach(child => {

            totalFees += Number(child.fee);

            if (child.supported) supportedCount++;

            container.innerHTML += `
                <div style="border:1px solid #ccc;padding:10px;margin:10px;">
                    <h3>${child.name}</h3>
                    <p>${child.age} years</p>
                    <p>${child.school}</p>
                    <p>${child.fee}</p>

                    <p>
                        ${child.supported ? "✅ Supported" : "❌ Not Supported"}
                    </p>

                    <button onclick="toggleSupport('${child._id}')">
                        Toggle Support
                    </button>

                    <button onclick="deleteChild('${child._id}')">
                        Delete
                    </button>
                </div>
            `;
        });

        document.getElementById("totalChildren").innerText = children.length;
        document.getElementById("totalFees").innerText = totalFees;
        document.getElementById("supportedCount").innerText = supportedCount;
    });
}

/* =======================
   ADD CHILD
======================= */
function addChild() {
    fetch("http://localhost:5000/api/children", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
            name: name.value,
            age: age.value,
            school: school.value,
            fee: fee.value
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;
        loadChildren();
    });
}

/* =======================
   DELETE CHILD
======================= */
function deleteChild(id) {
    fetch(`http://localhost:5000/api/children/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;
        loadChildren();
    });
}

/* =======================
   TOGGLE SUPPORT
======================= */
function toggleSupport(id) {
    fetch(`http://localhost:5000/api/children/${id}/toggle`, {
        method: "PUT",
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;
        loadChildren();
    });
}

/* =======================
   AUTO LOAD
======================= */
if (token) {
    loadChildren();
}