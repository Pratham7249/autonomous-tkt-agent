# 🎫 Autonomous Ticket Booking Agent

Production-grade autonomous booking agent for **RedBus** and **BookMyShow** with live remote Chrome automation and conversational AI interface.

![Platform](https://img.shields.io/badge/Platform-Windows-blue)
![Node](https://img.shields.io/badge/Node.js-20.x-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🚀 Features

### 🚌 RedBus Automation
- **12 bidirectional routes** across 4 cities (Pune, Mumbai, Nagpur, Aurangabad)
- Full end-to-end booking: bus selection → seat selection → boarding/dropping points → passenger details → payment page
- Multi-city support with dynamic location resolution
- Real operator data (Rahi Travels, Amrut Tours, Bhavana Travels, etc.)
- Autonomous form filling with insurance rejection

### 🎬 BookMyShow Automation
- **42 theaters** across Pune & PCMC (9 localities)
- Format selection (2D, 3D, IMAX, 4DX, Dolby Atmos)
- Showtime selection with time range filters
- Seat layout automation with preference support
- Price range filtering and theater search
- Area → Locality → Theater hierarchy

### 🤖 AI-Powered Interface
- Split-screen conversational UI (45% left panel / 55% right viewport)
- Live remote Chrome viewport with real-time automation preview
- Terminal drawer with color-coded logs
- Dark/Light theme toggle
- Gen-Z glassmorphism design with gradient accents

---

## 📋 Prerequisites

Before running this project, ensure you have:

1. **Node.js** (v20.x or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **Google Chrome** installed
   - Playwright will use your Chrome browser
   - Path: `C:\Program Files\Google\Chrome\Application\chrome.exe`

3. **PowerShell 5.1+** (comes with Windows 10/11)
   - Verify: `$PSVersionTable.PSVersion`

4. **Git** (for cloning the repo)
   - Download from: https://git-scm.com/

---

## 🛠️ Installation & Setup

### Step 1: Clone the Repository

Open PowerShell and run:

```powershell
# Navigate to your projects folder
cd D:\code

# Clone the repository
git clone https://github.com/Pratham7249/autonomous-tkt-agent.git

# Navigate into the project
cd autonomous-tkt-agent
```

### Step 2: Install Dependencies

```powershell
# Install all Node.js packages
npm install
```

This will install:
- `express` - Web server
- `playwright-core` - Browser automation
- `cors` - Cross-origin resource sharing

### Step 3: Verify Installation

Check that everything is installed correctly:

```powershell
# Check if node_modules exists
Test-Path .\node_modules

# Should return: True
```

---

## ▶️ Running the Application

### Method 1: Start Server (Recommended)

```powershell
# Navigate to project directory
cd D:\code\autonomous-tkt-agent

# Start the Node.js server
node server.js
```

You should see:
```
✅ Autonomous Ticket Agent Server running on http://localhost:3000
```

### Method 2: One-Line Command

```powershell
cd D:\code\autonomous-tkt-agent; node server.js
```

### Method 3: Background Process

To run in the background and continue using PowerShell:

```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\code\autonomous-tkt-agent'; node server.js"
```

---

## 🌐 Accessing the Application

Once the server is running:

1. **Main Dashboard**
   - Open your browser and go to: **http://localhost:3000**
   - This shows the split-screen interface with platform selection

2. **RedBus Booking Page**
   - Direct link: **http://localhost:3000/redbus.html**
   - Full booking workflow from search to payment

3. **Health Check**
   - API endpoint: **http://localhost:3000/api/health**
   - Returns: `{"status": "online"}`

---

## 🎯 How to Use

### RedBus Booking

1. Open **http://localhost:3000**
2. Click the **RedBus** pill (red bus icon)
3. Fill in the form:
   - **From City**: Select from dropdown (Pune/Mumbai/Nagpur/Aurangabad)
   - **To City**: Select destination
   - **Date**: Choose travel date
   - **Boarding Point**: First available (auto-selected)
   - **Dropping Point**: First available (auto-selected)
4. Enter passenger details:
   - Name, Age, Gender
   - Phone, Email, State
5. Click **"Execute Autonomous RedBus Agent"**
6. Watch the live Chrome automation in the right panel
7. Complete payment manually when the browser reaches the payment page

### BookMyShow Booking

1. Open **http://localhost:3000**
2. Click the **BookMyShow** pill (pink ticket icon)
3. Configure your preferences:
   - **Movie**: Enter movie name
   - **City/Locality**: Select from dropdowns
   - **Theater**: Choose from available theaters
   - **Date**: Select show date
   - **Format**: 2D, 3D, IMAX, etc.
   - **Showtime**: Pick preferred time slot
   - **Seats**: Select number of seats
4. Click **"Execute Autonomous BMS Agent"**
5. The agent will:
   - Navigate to BookMyShow
   - Search for the movie
   - Select theater and showtime
   - Choose seats
   - Fill contact details
   - Reach payment page
6. Complete payment manually

---

## 🔧 Advanced Usage

### Running Individual Scripts

You can run each platform automation directly from PowerShell:

#### RedBus Direct Automation

```powershell
node redbus_playwright.js
```

#### BookMyShow Direct Automation

```powershell
node bms_workflow.js
```

### CLI with Custom Parameters

#### RedBus with CLI args:

```powershell
node redbus_workflow.js --from="Pune" --to="Mumbai" --date="Tomorrow"
```

#### BookMyShow with CLI args:

```powershell
node bms_workflow.js --movie="Pushpa 2" --theater="PVR Icon" --date="Tomorrow" --seats=2
```

---

## 🛑 Stopping the Server

### Method 1: In the Running Terminal

Press `Ctrl + C` in the PowerShell window where the server is running.

### Method 2: Kill Node Process

```powershell
# Stop all Node.js processes
Stop-Process -Name "node" -Force
```

### Method 3: Find and Kill Specific Process

```powershell
# Find the process using port 3000
netstat -ano | findstr :3000

# Kill by PID (replace 1234 with actual PID)
Stop-Process -Id 1234 -Force
```

---

## 📁 Project Structure

```
autonomous-tkt-agent/
├── public/                    # Frontend files
│   ├── index.html            # Main dashboard (split-screen UI)
│   ├── redbus.html           # RedBus booking page
│   ├── style.css             # Gen-Z glassmorphism styles
│   ├── redbus.css            # RedBus page styles
│   ├── app.js                # Main dashboard JS
│   └── redbus.js             # RedBus page JS
├── redbus_playwright.js       # RedBus Playwright automation
├── redbus_workflow.js         # RedBus workflow logic + 12 routes
├── bms_workflow.js            # BookMyShow workflow + 42 theaters
├── server.js                  # Express server (port 3000)
├── package.json               # Dependencies
└── README.md                  # This file
```

---

## 🌍 Supported Routes & Cities

### RedBus Routes (12 Bidirectional)

| From      | To         | Operators                        |
|-----------|------------|----------------------------------|
| Pune      | Mumbai     | Rahi Travels, Amrut Tours        |
| Pune      | Aurangabad | Rahi, Amrut, Bhavana             |
| Pune      | Nagpur     | Generic buses                    |
| Mumbai    | Pune       | Rahi Travels, Amrut Tours        |
| Mumbai    | Aurangabad | Generic buses                    |
| Mumbai    | Nagpur     | Generic buses                    |
| Nagpur    | Pune       | Generic buses                    |
| Nagpur    | Mumbai     | Generic buses                    |
| Nagpur    | Aurangabad | Generic buses                    |
| Aurangabad| Pune       | Rahi, Amrut, Bhavana             |
| Aurangabad| Mumbai     | Generic buses                    |
| Aurangabad| Nagpur     | Generic buses                    |

### BookMyShow Theaters (42 Total)

**Pune Areas:**
- Wakad, Hinjewadi, Baner, Kothrud, Viman Nagar, Koregaon Park, Camp, Hadapsar

**PCMC Areas:**
- Pimpri

**Sample Theaters:**
- PVR Icon Pavilion (Shivaji Nagar)
- Cinépolis Seasons Mall (Magarpatta)
- E-Square Leisure Quest (Pimpri)
- City Pride Kothrud
- And 38 more...

---

## 🐛 Troubleshooting

### Issue: `Cannot find module 'express'`

**Solution:**
```powershell
npm install
```

### Issue: Port 3000 already in use

**Solution:**
```powershell
# Kill the process using port 3000
netstat -ano | findstr :3000
Stop-Process -Id <PID> -Force

# Or change the port in server.js (line ~12):
# const PORT = 3001;
```

### Issue: Chrome not found by Playwright

**Solution:**

Ensure Chrome is installed at:
```
C:\Program Files\Google\Chrome\Application\chrome.exe
```

If installed elsewhere, update the path in `redbus_playwright.js` and `bms_workflow.js`:
```javascript
const browser = await chromium.launch({
  channel: 'chrome',
  executablePath: 'YOUR_CHROME_PATH_HERE'
});
```

### Issue: Browser closes immediately

This is normal behavior in headless mode. To keep the browser open:

The scripts are configured with `headless: false` by default, so Chrome should stay open during automation.

### Issue: Seat selection fails on RedBus

The script uses live DOM inspection. If RedBus changes their HTML structure, the selectors may need updating. Check the console logs for detailed error messages.

---

## 🔐 Security & Privacy

⚠️ **Important Notes:**

1. **Payment Information**: 
   - This automation **stops at the payment page**
   - You must complete payment manually
   - Never share payment details with automation scripts

2. **Personal Data**:
   - All form data is processed locally
   - No data is sent to external servers (except the booking platforms)
   - Booking confirmations are saved as JSON files locally

3. **Browser Control**:
   - The agent uses `playwright-core` to control Chrome
   - You can take manual control at any time
   - Close the browser window to stop automation

---

## 📊 Output Files

The automation generates booking summaries:

- `redbus_booking_summary.json` - RedBus booking details
- `bms_booking_summary.json` - BookMyShow booking details
- `booking_summary.png` - Screenshots of booking confirmations

---

## 🤝 Contributing

This is a personal project. Feel free to fork and customize for your needs.

---

## 📄 License

MIT License - Use freely for personal and educational purposes.

---

## 💡 Tips

1. **Keep Chrome Open**: Watch the automation live in the Chrome window
2. **Check Terminal Logs**: Detailed step-by-step logs appear in the terminal
3. **Use Dark Mode**: Toggle theme with the sun/moon icon in the top-right
4. **Multiple Bookings**: Complete one booking before starting another
5. **Network Speed**: Slower networks may require longer timeouts

---

## 🆘 Support

For issues or questions:
1. Check the **Troubleshooting** section above
2. Review terminal logs for error messages
3. Ensure all prerequisites are installed
4. Try running with `node server.js` in a fresh PowerShell window

---

## 🎨 Screenshots

### Main Dashboard
Split-screen interface with platform selection, form configuration, and live Chrome viewport.

### RedBus Automation
Live browser automation showing bus selection, seat selection, and passenger form filling.

### BookMyShow Flow
Theater selection, seat layout, and booking confirmation.

---

## 🔄 Updates

**Latest Version**: v2.0
- Removed IRCTC section (focused on RedBus + BMS)
- Added Gen-Z visual refresh with glassmorphism
- Upgraded to Syne, Space Grotesk, and Fira Code fonts
- 42 theaters across Pune/PCMC
- 12 bidirectional RedBus routes

---

**Made with ❤️ for autonomous ticket booking**
