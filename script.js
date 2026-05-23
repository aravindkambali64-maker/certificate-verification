// Initialize Mock Data in LocalStorage
const dbKey = 'gmu_certs_v3';
const defaultData = {};

if (!localStorage.getItem(dbKey)) {
    localStorage.setItem(dbKey, JSON.stringify(defaultData));
}

function getCerts() {
    return JSON.parse(localStorage.getItem(dbKey));
}

function saveCert(cert) {
    const certs = getCerts();
    certs[cert.id] = cert;
    localStorage.setItem(dbKey, JSON.stringify(certs));
}

document.addEventListener('DOMContentLoaded', () => {
    // Verification Logic
    const verifyForm = document.getElementById('verify-form');
    if (verifyForm) {
        verifyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const certId = document.getElementById('cert-id').value.trim().toUpperCase();
            const resultDiv = document.getElementById('result');
            const certs = getCerts();
            const cert = certs[certId];

            resultDiv.classList.remove('hidden');
            if (cert) {
                resultDiv.innerHTML = `
                    <div class="cert-result">
                        <div class="status-badge valid"><i class="fa-solid fa-check-circle"></i> Verified Authentic</div>
                        <div class="details-grid">
                            <div class="detail-item"><span>Student Name</span><strong>${cert.name}</strong></div>
                            <div class="detail-item"><span>Certificate ID</span><strong>${cert.id}</strong></div>
                            <div class="detail-item"><span>Course / Program</span><strong>${cert.course}</strong></div>
                            <div class="detail-item"><span>Passing Year</span><strong>${cert.year}</strong></div>
                            <div class="detail-item"><span>Grade / Class</span><strong>${cert.grade}</strong></div>
                        </div>
                        <div class="qr-box">
                            <i class="fa-solid fa-qrcode fa-5x" style="color:var(--primary);"></i>
                            <p style="margin-top:10px; font-size:0.9rem; color:var(--text-muted);">Scan for Digital Record</p>
                        </div>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div class="cert-result" style="text-align:center; background:var(--bg-white); border:1px solid var(--danger);">
                        <div class="status-badge invalid"><i class="fa-solid fa-times-circle"></i> Invalid Certificate</div>
                        <p style="margin-top:1rem; color:var(--text-dark);">The Certificate ID <strong>${certId}</strong> does not exist in the GM University database.</p>
                    </div>
                `;
            }
        });
    }

    // Admin Login Logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('username').value.trim();
            const pass = document.getElementById('password').value.trim();
            if (user === 'admin' && pass === 'admin123') {
                sessionStorage.setItem('admin', 'true');
                window.location.href = 'admin-dashboard.html';
            } else {
                alert('Invalid credentials! Use admin / admin123');
            }
        });
    }

    // Admin Dashboard Guard & Logic
    const adminPanel = document.getElementById('admin-panel');
    if (adminPanel) {
        if (sessionStorage.getItem('admin') !== 'true') {
            window.location.href = 'admin-login.html';
        }

        const uploadForm = document.getElementById('upload-form');
        uploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newCert = {
                id: document.getElementById('new-id').value.toUpperCase(),
                name: document.getElementById('new-name').value,
                course: document.getElementById('new-course').value,
                year: document.getElementById('new-year').value,
                grade: document.getElementById('new-grade').value
            };
            saveCert(newCert);
            alert('Certificate Saved Successfully!');
            uploadForm.reset();
            
            // Reset edit mode if active
            document.getElementById('new-id').readOnly = false;
            document.getElementById('new-id').style.backgroundColor = '';
            document.querySelector('#upload-form button[type="submit"]').innerHTML = '<i class="fa-solid fa-upload"></i> Issue Certificate';
            
            loadCertificates();
        });

        document.getElementById('logout').addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('admin');
            window.location.href = 'index.html';
        });

        function loadCertificates() {
            const list = document.getElementById('cert-list');
            list.innerHTML = '';
            const certs = getCerts();
            for (let key in certs) {
                list.innerHTML += `<li>
                    <span><strong style="color:var(--primary);">${certs[key].id}</strong> - ${certs[key].name} (${certs[key].course})</span>
                    <div>
                        <button class="btn edit-btn" data-id="${certs[key].id}" style="padding: 2px 8px; font-size: 0.8rem; background: var(--accent); color: var(--primary); margin-right: 5px;"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn delete-btn" data-id="${certs[key].id}" style="padding: 2px 8px; font-size: 0.8rem; background: var(--danger); color: white; margin-right: 5px;"><i class="fa-solid fa-trash"></i> Delete</button>
                        <span class="status-badge valid" style="margin:0; padding:2px 10px; font-size:0.8rem;">Active</span>
                    </div>
                </li>`;
            }

            // Bind edit buttons
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idToEdit = e.target.closest('.edit-btn').getAttribute('data-id');
                    const cert = getCerts()[idToEdit];
                    if(cert) {
                        document.getElementById('new-id').value = cert.id;
                        document.getElementById('new-name').value = cert.name;
                        document.getElementById('new-course').value = cert.course;
                        document.getElementById('new-year').value = cert.year;
                        document.getElementById('new-grade').value = cert.grade;
                        
                        document.getElementById('new-id').readOnly = true;
                        document.getElementById('new-id').style.backgroundColor = '#ddd';
                        document.querySelector('#upload-form button[type="submit"]').innerHTML = '<i class="fa-solid fa-save"></i> Update Certificate';
                    }
                });
            });

            // Bind delete buttons
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idToDelete = e.target.closest('.delete-btn').getAttribute('data-id');
                    if(confirm(`Are you sure you want to completely revoke and delete certificate ${idToDelete}?`)) {
                        const certs = getCerts();
                        delete certs[idToDelete];
                        localStorage.setItem(dbKey, JSON.stringify(certs));
                        loadCertificates(); // Refresh UI list
                    }
                });
            });
        }
        loadCertificates();
    }
});
