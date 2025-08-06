# 🚀 Deployment Guide

This guide will help you deploy the Survey Data Parser to GitHub Pages.

## 📋 Prerequisites

- A GitHub account
- Git installed on your computer
- Basic knowledge of Git commands

## 🔧 Step-by-Step Deployment

### 1. Create a New Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name your repository (e.g., `survey-data-parser`)
5. Make it public or private (your choice)
6. **Don't** initialize with README, .gitignore, or license (we already have these)
7. Click "Create repository"

### 2. Upload Your Files

#### Option A: Using Git (Recommended)

1. Open your terminal/command prompt
2. Navigate to your project folder:
   ```bash
   cd /path/to/your/Condor_TxtToShp
   ```

3. Initialize Git repository:
   ```bash
   git init
   ```

4. Add all files:
   ```bash
   git add .
   ```

5. Commit the files:
   ```bash
   git commit -m "Initial commit: Survey Data Parser"
   ```

6. Add your GitHub repository as remote:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   ```

7. Push to GitHub:
   ```bash
   git push -u origin main
   ```

#### Option B: Using GitHub Web Interface

1. Go to your new repository on GitHub
2. Click "uploading an existing file"
3. Drag and drop all files from your project folder
4. Add a commit message
5. Click "Commit changes"

### 3. Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on "Settings" tab
3. Scroll down to "Pages" section (in the left sidebar)
4. Under "Source", select "Deploy from a branch"
5. Choose "main" branch
6. Select "/ (root)" folder
7. Click "Save"

### 4. Access Your Application

After a few minutes, your application will be available at:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME
```

## 🔄 Updating Your Application

When you make changes to your code:

1. Save your changes
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update: description of changes"
   git push
   ```
3. GitHub Pages will automatically rebuild and deploy your changes

## 🛠️ Troubleshooting

### Common Issues

1. **Page not found (404)**
   - Make sure you enabled GitHub Pages in repository settings
   - Check that your repository is public (or you have GitHub Pro for private repos)
   - Wait a few minutes for the initial deployment

2. **Files not loading**
   - Check that all file paths in `index.html` are correct
   - Ensure all files are committed and pushed to GitHub

3. **JavaScript errors**
   - Open browser developer tools (F12) to check for errors
   - Verify that all JavaScript files are properly linked

### Getting Help

- Check the [GitHub Pages documentation](https://pages.github.com/)
- Review your repository's "Actions" tab for deployment status
- Check the browser console for JavaScript errors

## 🌐 Custom Domain (Optional)

If you want to use a custom domain:

1. Go to repository Settings → Pages
2. Enter your domain in the "Custom domain" field
3. Add a CNAME file to your repository with your domain
4. Configure your DNS provider to point to `YOUR_USERNAME.github.io`

## 📱 Testing

After deployment, test your application by:

1. Uploading the sample data file (`sample_data.txt`)
2. Processing the data
3. Downloading both CSV and Shapefile formats
4. Testing on different devices and browsers

Your Survey Data Parser is now live and ready to use! 🎉 