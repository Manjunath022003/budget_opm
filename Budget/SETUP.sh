#!/bin/bash
# Installation & Setup Script for Corrected Groq Finance Service

echo "🔧 Budget Optimization Assistant - Setup Guide"
echo "=============================================="
echo ""

# Step 1: Install Groq SDK
echo "📦 Step 1: Installing Groq SDK..."
cd backend
npm install groq-sdk

if [ $? -eq 0 ]; then
    echo "✅ Groq SDK installed successfully"
else
    echo "❌ Failed to install Groq SDK"
    exit 1
fi

echo ""
echo "⚙️  Step 2: Environment Configuration"
echo "====================================="
echo ""
echo "Please add the following to your .env file in the backend directory:"
echo ""
echo "GROQ_API_KEY=your_groq_api_key_here"
echo ""
echo "To get your API key:"
echo "1. Visit: https://console.groq.com"
echo "2. Sign up or login"
echo "3. Create an API key"
echo "4. Copy the key to .env"
echo ""

# Step 3: Verify Installation
echo "🔍 Step 3: Verifying Installation"
echo "=================================="
echo ""

# Check if groq-sdk is installed
if npm ls groq-sdk &> /dev/null; then
    echo "✅ groq-sdk is installed"
else
    echo "❌ groq-sdk not found. Please run: npm install groq-sdk"
    exit 1
fi

# Check if .env has GROQ_API_KEY
if grep -q "GROQ_API_KEY" ../.env 2>/dev/null; then
    echo "✅ GROQ_API_KEY found in .env"
else
    echo "⚠️  GROQ_API_KEY not found in .env - you'll need to add it"
fi

echo ""
echo "✅ Installation Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Add GROQ_API_KEY to backend/.env"
echo "2. Start backend: npm start"
echo "3. Test the endpoint: POST /api/groq/analyze"
echo ""
echo "📚 Documentation:"
echo "  - QUICK_REFERENCE.md - Start here!"
echo "  - IMPLEMENTATION_GUIDE.md - Technical details"
echo "  - API_TEST_EXAMPLES.md - Example requests/responses"
echo "  - MIGRATION_GUIDE.md - Migrating from old system"
echo ""
