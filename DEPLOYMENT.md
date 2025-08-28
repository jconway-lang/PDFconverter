# Deployment Guide: Benefits Card Creator

This guide will walk you through deploying the Benefits Card Creator to GitHub and Vercel.

## Step 1: Create GitHub Repository

1. **Go to GitHub.com** and sign in to your account
2. **Click the "+" icon** in the top right corner and select "New repository"
3. **Name your repository**: `benefits-card-creator` (or any name you prefer)
4. **Make it Public** (recommended for Vercel deployment)
5. **Don't initialize** with README, .gitignore, or license (we already have these)
6. **Click "Create repository"**

## Step 2: Push to GitHub

Run these commands in your terminal (replace `YOUR_USERNAME` with your GitHub username):

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/benefits-card-creator.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

### Option A: Automatic Deployment (Recommended)

1. **Go to [vercel.com](https://vercel.com)** and sign in with your GitHub account
2. **Click "New Project"**
3. **Import your repository** from the list
4. **Configure the project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (should auto-detect)
   - **Output Directory**: `dist` (should auto-detect)
5. **Click "Deploy"**

### Option B: Manual Deployment

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

## Step 4: Configure Environment (Optional)

If you need to add environment variables later:

1. Go to your Vercel project dashboard
2. Navigate to "Settings" → "Environment Variables"
3. Add any required variables

## Step 5: Custom Domain (Optional)

1. In your Vercel project dashboard, go to "Settings" → "Domains"
2. Add your custom domain
3. Follow the DNS configuration instructions

## Automatic Deployments

Once set up, Vercel will automatically:
- Deploy when you push to the `main` branch
- Create preview deployments for pull requests
- Provide you with a unique URL for your app

## Troubleshooting

### Build Errors
- Check that all dependencies are in `package.json`
- Ensure the build command is correct: `npm run build`
- Verify the output directory is `dist`

### PDF.js Worker Issues
- The app uses CDN-hosted PDF.js workers
- If you have issues, you may need to configure CORS headers

### File Upload Issues
- Vercel has a 4MB file size limit for serverless functions
- For larger files, consider using external storage (AWS S3, etc.)

## Monitoring

- **Vercel Analytics**: Enable in your project settings
- **Error Tracking**: Consider adding Sentry or similar
- **Performance**: Monitor Core Web Vitals in Vercel dashboard

## Updates

To update your deployed app:

1. Make changes to your code
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update description"
   git push
   ```
3. Vercel will automatically redeploy

## Support

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **GitHub Help**: [help.github.com](https://help.github.com)
- **Project Issues**: Create an issue in your GitHub repository
