# SnapGuide AI - Vercel Deployment Guide

This project is optimized for deployment on [Vercel](https://vercel.com).

## 🚀 How to Deploy

1. **Push to GitHub**: Upload your code to a GitHub repository.
2. **Import to Vercel**: Connect your GitHub account to Vercel and import this repository.
3. **Environment Variables**: In the Vercel project settings, add the following environment variable:
   - `GEMINI_API_KEY`: Your Google Gemini API Key. You can get one from the [Google AI Studio](https://aistudio.google.com/app/apikey).
4. **Deploy**: Vercel will automatically detect the Vite configuration and build your site.

## 🛠 Project Structure

- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS 4
- **Animations**: Motion
- **Icons**: Lucide React
- **AI**: Gemini 3 Flash (Client-side integration)

## 📁 Configuration Files

- `vercel.json`: Ensures correct routing for the Single Page Application (SPA).
- `vite.config.ts`: Passes the `GEMINI_API_KEY` to the client at build time.
- `package.json`: Contains the build and dependencies required for production.
