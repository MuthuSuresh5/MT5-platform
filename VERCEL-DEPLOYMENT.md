# 🚀 Deploy TradingView MT5 Platform to Vercel

## Step 1: Setup MongoDB Atlas (Cloud Database)

### 1.1 Create MongoDB Atlas Account
1. Go to: https://www.mongodb.com/atlas
2. Sign up for free account
3. Create new cluster (free tier)
4. Wait for cluster to deploy (2-3 minutes)

### 1.2 Get Connection String
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/tradingview-mt5
   ```

### 1.3 Setup Database Access
1. Go to "Database Access" → Add user
2. Create username/password
3. Go to "Network Access" → Add IP (0.0.0.0/0 for all)

## Step 2: Prepare for Vercel Deployment

### 2.1 Install Vercel CLI
```bash
npm install -g vercel
```

### 2.2 Login to Vercel
```bash
vercel login
```

### 2.3 Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit"
```

## Step 3: Deploy to Vercel

### 3.1 Deploy Command
```bash
vercel
```

### 3.2 Follow Prompts
```
? Set up and deploy "fiverr"? [Y/n] Y
? Which scope? Your Username
? Link to existing project? [y/N] N
? What's your project's name? tradingview-mt5
? In which directory is your code located? ./
```

### 3.3 Set Environment Variables
```bash
# Set production environment variables
vercel env add MONGODB_URI
# Paste your MongoDB Atlas connection string

vercel env add JWT_SECRET
# Enter: your-super-secret-production-jwt-key

vercel env add NODE_ENV
# Enter: production
```

### 3.4 Redeploy with Environment Variables
```bash
vercel --prod
```

## Step 4: Configure Production Settings

### 4.1 Your Live URLs
After deployment, you'll get:
```
✅ Production: https://tradingview-mt5-username.vercel.app
✅ Dashboard: https://tradingview-mt5-username.vercel.app/dashboard
✅ Webhook: https://tradingview-mt5-username.vercel.app/webhook/YOUR_API_KEY
```

### 4.2 Update TradingView Webhooks
Replace localhost URLs with your Vercel domain:
```
Old: http://localhost:3001/webhook/YOUR_API_KEY
New: https://tradingview-mt5-username.vercel.app/webhook/YOUR_API_KEY
```

## Step 5: Test Production Deployment

### 5.1 Test Website
1. Visit: https://your-app.vercel.app
2. Register new account
3. Add MT5 credentials
4. Copy production webhook URL

### 5.2 Test Webhook
```bash
curl -X POST https://your-app.vercel.app/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"EURUSD","lots":0.1}'
```

### 5.3 Update MT5 EA
Change server URL in MT5 EA:
```mql5
input string SERVER_URL = "https://your-app.vercel.app";
```

## Step 6: Domain Setup (Optional)

### 6.1 Custom Domain
1. Go to Vercel dashboard
2. Select your project
3. Go to "Domains" tab
4. Add your custom domain
5. Update DNS records as instructed

## Troubleshooting:

### Common Issues:
1. **MongoDB Connection**: Ensure IP whitelist includes 0.0.0.0/0
2. **Environment Variables**: Check all vars are set in Vercel dashboard
3. **CORS Issues**: Vercel handles CORS automatically
4. **Function Timeout**: Vercel has 10s timeout for free tier

### Check Deployment:
```bash
# View deployment logs
vercel logs

# Check environment variables
vercel env ls
```

## 🎉 Success!
Your TradingView MT5 platform is now live on Vercel with:
- ✅ Global CDN distribution
- ✅ Automatic HTTPS
- ✅ Serverless scaling
- ✅ MongoDB Atlas integration
- ✅ Production-ready webhook endpoints

**Your live webhook URL:**
`https://your-app.vercel.app/webhook/YOUR_API_KEY`