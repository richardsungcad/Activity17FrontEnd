// ======================= //
// Dashboard JavaScript   //
// ======================= //

// API URL is already defined in script.js
// const API_URL is global from script.js

let currentUserId = null;
let currentUserData = null;

// DOM Elements - declared here but assigned in DOMContentLoaded
let profileForm;
let changePasswordForm;
let profilePictureInput;
let profileImage;
let logoutBtn;
let deleteAccountBtn;

// ======================= //
// Initialize Dashboard
// ======================= //

document.addEventListener('DOMContentLoaded', async function() {
    // Assign DOM Elements after DOM is loaded
    profileForm = document.getElementById('profileForm');
    changePasswordForm = document.getElementById('changePasswordForm');
    profilePictureInput = document.getElementById('profilePictureInput');
    profileImage = document.getElementById('profileImage');
    logoutBtn = document.getElementById('logoutBtn');
    deleteAccountBtn = document.getElementById('deleteAccountBtn');

    // Setup event listeners
    setupEventListeners();
    
    // Check if user is logged in
    const userData = localStorage.getItem('userData');
    
    if (!userData) {
        showAlert('Please login first', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }

    currentUserData = JSON.parse(userData);
    currentUserId = currentUserData.id;

    // Load user profile
    await loadUserProfile();
    setupMenuLinks();
});

// ======================= //
// Setup Event Listeners
// ======================= //

function setupEventListeners() {
    // Profile Picture Upload
    profilePictureInput.addEventListener('change', async function(e) {
        const file = e.target.files[0];
        
        if (!file) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            showAlert('Only JPG, PNG, and GIF images are allowed', 'error');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showAlert('File size must be less than 5MB', 'error');
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onload = function(event) {
            profileImage.src = event.target.result;
        };
        reader.readAsDataURL(file);

        // Upload to server
        const formData = new FormData();
        formData.append('profilePicture', file);

        try {
            console.log('Uploading image for user:', currentUserId);
            
            const response = await authenticatedFetch(`${API_URL}/users/upload-profile-picture/${currentUserId}`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            console.log('Upload response:', data);

            if (!response.ok) {
                console.error('Upload error:', data);
                showAlert(data.message || data.error || 'Upload failed', 'error');
                return;
            }

            showAlert('Profile picture updated successfully!', 'success');

        } catch (error) {
            console.error('Error uploading picture:', error);
            showAlert(`Error: ${error.message}`, 'error');
        }
    });

    // Profile Form Handler
    profileForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('profileName').value.trim();
        const email = document.getElementById('profileEmail').value.trim();
        const phone = document.getElementById('profilePhone').value.trim();

        if (!name) {
            showAlert('Please enter your name', 'error');
            return;
        }

        try {
            const response = await authenticatedFetch(`${API_URL}/users/update-profile/${currentUserId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    phone: phone || null
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showAlert(data.message || 'Update failed', 'error');
                return;
            }

            showAlert('Profile updated successfully', 'success');

            // Update stored user data
            currentUserData.name = name;
            currentUserData.phone = phone;
            localStorage.setItem('userData', JSON.stringify(currentUserData));

        } catch (error) {
            console.error('Error updating profile:', error);
            showAlert('Error updating profile', 'error');
        }
    });

    // Change Password Handler
    changePasswordForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const currentPassword = document.getElementById('currentPassword').value.trim();
        const newPassword = document.getElementById('newPassword').value.trim();
        const confirmNewPassword = document.getElementById('confirmNewPassword').value.trim();

        if (!currentPassword || !newPassword || !confirmNewPassword) {
            showAlert('Please fill in all password fields', 'error');
            return;
        }

        if (newPassword.length < 6) {
            showAlert('New password must be at least 6 characters', 'error');
            return;
        }

        if (newPassword !== confirmNewPassword) {
            showAlert('New passwords do not match', 'error');
            return;
        }

        try {
            const response = await authenticatedFetch(`${API_URL}/users/change-password/${currentUserId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showAlert(data.message || 'Password change failed', 'error');
                return;
            }

            showAlert('Password changed successfully', 'success');
            changePasswordForm.reset();

        } catch (error) {
            console.error('Error changing password:', error);
            showAlert('Error changing password', 'error');
        }
    });

    // Logout Handler
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();

        localStorage.removeItem('userData');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('authToken');

        showAlert('Logged out successfully', 'success');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });

    // Delete Account Handler
    deleteAccountBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            if (confirm('Please confirm: This will permanently delete your account and all your data.')) {
                deleteAccount();
            }
        }
    });
}

// ======================= //
// Load User Profile
// ======================= //

async function loadUserProfile() {
    try {
        const response = await authenticatedFetch(`${API_URL}/users/profile/${currentUserId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Failed to load profile:', data.message);
            return;
        }

        // Update form with user data
        document.getElementById('profileName').value = data.user.name || '';
        document.getElementById('profileEmail').value = data.user.email || '';
        document.getElementById('profilePhone').value = data.user.phone || '';

        // Load profile picture if exists
        if (data.user.profile_pic) {
            profileImage.src = `${API_URL}/uploads/${data.user.profile_pic}`;
        }

    } catch (error) {
        console.error('Error loading profile:', error);
        showAlert('Error loading profile data', 'error');
    }
}

// ======================= //
// Delete Account Function
// ======================= //

async function deleteAccount() {
    try {
        const response = await authenticatedFetch(`${API_URL}/users/delete-account/${currentUserId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (!response.ok) {
            showAlert(data.message || 'Delete failed', 'error');
            return;
        }

        showAlert('Account deleted successfully', 'success');

        localStorage.removeItem('userData');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('authToken');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

    } catch (error) {
        console.error('Error deleting account:', error);
        showAlert('Error deleting account', 'error');
    }
}
