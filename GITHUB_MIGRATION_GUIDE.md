# GitHub Migration Guide for Polillo Rides

## Complete Step-by-Step Instructions

### PART 1: Create GitHub Repository (5 minutes)

#### Step 1: Sign Up / Log In to GitHub
- Go to https://github.com
- Sign up (if new) or log in (if existing account)

#### Step 2: Create New Repository
- Click **+ icon** (top right) → "New repository"
- Fill in:
  - **Repository name:** `polillo-rides` (or preferred name)
  - **Description:** "Polillo Rides - React Native Expo motorcycle booking app"
  - **Visibility:** Select **Public** (so I can access it)
  - **Initialize with:** Check ✅ "Add a README.md"
  - Click **Create repository**

#### Step 3: Copy Repository URL
- On the new repo page, click **Code** button (green)
- Copy the HTTPS URL (e.g., `https://github.com/yourusername/polillo-rides.git`)
- Save it (you'll need it in a moment)

---

### PART 2: Initialize Git Locally (3 minutes)

#### Step 4: Open PowerShell Terminal
- Right-click desktop → "Open here in Windows Terminal" (or open PowerShell)
- Navigate to project:
  ```powershell
  cd C:\Users\Toshiba\Desktop\PolliloRidesFinal
  ```

#### Step 5: Initialize Git Repository
```powershell
git init
```

#### Step 6: Check Git Status
```powershell
git status
```
You should see all your files listed in red (untracked).

#### Step 7: Connect to GitHub
```powershell
git remote add origin https://github.com/YOUR_USERNAME/polillo-rides.git
```
Replace `YOUR_USERNAME` with your actual GitHub username.

#### Step 8: Verify Connection
```powershell
git remote -v
```
Should show:
```
origin  https://github.com/YOUR_USERNAME/polillo-rides.git (fetch)
origin  https://github.com/YOUR_USERNAME/polillo-rides.git (push)
```

---

### PART 3: Prepare Files (.gitignore) (2 minutes)

#### Step 9: Verify .gitignore
The `.gitignore` file is already created and prevents:
- `node_modules/` (big, can reinstall)
- `.env` (contains Supabase secrets - NEVER push!)
- `.expo/` (temp Expo cache)

Check it:
```powershell
cat .gitignore
```

---

### PART 4: Stage and Commit (3 minutes)

#### Step 10: Stage All Files
```powershell
git add .
```

#### Step 11: Create First Commit
```powershell
git commit -m "Initial commit: Landing screen, Dashboard UI, Supabase integration"
```

#### Step 12: Verify Commit
```powershell
git log --oneline
```
Should show your commit.

---

### PART 5: Push to GitHub (3 minutes)

#### Step 13: Rename Branch to 'main' (GitHub default)
```powershell
git branch -M main
```

#### Step 14: Push to GitHub
```powershell
git push -u origin main
```

You may be asked to authenticate:
- **Method 1 (Easiest):** Use GitHub CLI (if installed)
- **Method 2:** Browser opens → Click "Authorize git Credential Manager"
- **Method 3:** Use Personal Access Token (PAT)

#### Step 15: Verify on GitHub
- Go to https://github.com/YOUR_USERNAME/polillo-rides
- You should see all your files uploaded!

---

### PART 6: Share with Me (1 minute)

#### Step 16: Send Repository URL
Once pushed, share the repository URL with me:
```
https://github.com/YOUR_USERNAME/polillo-rides
```

I can then:
- ✅ Access and review your code
- ✅ Clone your project locally
- ✅ Convert React Web UI to React Native
- ✅ Wire all changes and push them back
- ✅ Create Pull Requests with detailed explanations

---

## Daily Development Workflow (After Initial Setup)

### Making Changes

```powershell
# 1. Create a new branch for features
git checkout -b feature/add-auth-screens

# 2. Make your changes
# (edit files in VS Code)

# 3. Stage changes
git add .

# 4. Commit with clear message
git commit -m "feat: add Supabase authentication to login form"

# 5. Push to GitHub
git push origin feature/add-auth-screens

# 6. Open Pull Request on GitHub website
# (to merge into main when ready)
```

### Pulling Latest Changes

```powershell
# 1. Fetch latest from GitHub
git fetch origin

# 2. Merge into current branch
git pull origin main
```

---

## Common Git Commands Cheat Sheet

| Command | Purpose |
|---------|---------|
| `git init` | Initialize local repository |
| `git remote add origin [URL]` | Connect to GitHub |
| `git add .` | Stage all changes |
| `git commit -m "message"` | Create commit with message |
| `git push origin main` | Push to GitHub |
| `git pull origin main` | Get latest from GitHub |
| `git log --oneline` | View commit history |
| `git status` | See changed files |
| `git checkout -b feature/name` | Create new branch |
| `git branch -a` | List all branches |
| `git diff` | See exact changes |

---

## Troubleshooting

### Error: "Git not installed"
- Download from https://git-scm.com/download/win
- Install with defaults
- Restart PowerShell

### Error: "Authentication failed"
```powershell
# Option 1: Use Personal Access Token
# Go to GitHub → Settings → Developer settings → Personal access tokens
# Generate new token with "repo" scope
# Use token as password when prompted

# Option 2: Clear cached credentials
git credential reject
```

### Error: ".env is being tracked"
If you accidentally committed `.env`:
```powershell
git rm --cached .env
git commit -m "Remove .env from tracking"
git push origin main
```

### Large file warning
If files > 100MB, use GitHub LFS:
```powershell
git lfs install
git lfs track "*.mp4"
git add .
git commit -m "Add large files"
```

---

## What I Can Do Once Repo is Shared

After you send me the GitHub URL, I will:

1. **Clone your repo locally** to my environment
2. **Analyze your React Web code** (from Drive or GitHub)
3. **Convert each UI component** to React Native equivalents:
   - Web `<div>` → React Native `<View>`
   - Web `<button>` → React Native `<TouchableOpacity>`
   - Web `<input>` → React Native `<TextInput>`
   - Web CSS → React Native `StyleSheet`
4. **Wire to Supabase** (authentication, real-time listeners, etc.)
5. **Push all changes** with clear commit messages
6. **Create Pull Requests** explaining each change
7. **Test in Expo** before finalizing

---

## Next: Upload Your React Web Code

Once repo is set up, upload your existing React Web project:

```powershell
# Copy your web project files into a web/ subdirectory
mkdir web
# Copy your React Web components/pages into web/

git add web/
git commit -m "docs: add reference web code for React Native conversion"
git push origin main
```

This way I can see exactly what needs to be converted!

---

## Questions?

If you get stuck at any step, let me know:
- The exact error message
- Which step you're on (1-16)
- Screenshot of terminal/error

I'm here to help! 🚀
