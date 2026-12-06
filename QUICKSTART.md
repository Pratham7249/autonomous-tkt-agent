# ⚡ Quick Start Guide

Get the Autonomous Ticket Agent running in **3 minutes** on Windows.

---

## 🎯 Installation (One-Time Setup)

Open **PowerShell** and run these commands:

```powershell
# 1. Clone the repository
git clone https://github.com/Pratham7249/autonomous-tkt-agent.git
cd autonomous-tkt-agent

# 2. Install dependencies
npm install

# 3. Start the server
node server.js
```

✅ **Done!** Open your browser to: **http://localhost:3000**

---

## 🚀 Daily Usage

Every time you want to run the app:

```powershell
# Navigate to project
cd D:\code\autonomous-tkt-agent

# Start server
node server.js
```

Then open: **http://localhost:3000**

---

## 🎫 Book a Bus Ticket (RedBus)

1. Go to **http://localhost:3000**
2. Click the **RedBus** pill (🚌 red button)
3. Select:
   - From: `Pune`
   - To: `Mumbai`
   - Date: `Tomorrow`
4. Enter passenger details (Name, Age, Phone, Email)
5. Click **"Execute Autonomous RedBus Agent"**
6. Watch Chrome automation happen live! 🎬
7. Complete payment manually when prompted

**Time to payment page**: ~90 seconds

---

## 🎬 Book Movie Tickets (BookMyShow)

1. Go to **http://localhost:3000**
2. Click the **BookMyShow** pill (🎟️ pink button)
3. Enter:
   - Movie: `Pushpa 2`
   - Theater: `PVR Icon Pavilion`
   - Date: `Tomorrow`
   - Seats: `2`
4. Click **"Execute Autonomous BMS Agent"**
5. Watch the magic happen! ✨
6. Complete payment manually

**Time to payment page**: ~2 minutes

---

## 🛑 Stop the Server

Press `Ctrl + C` in the PowerShell window.

Or run:
```powershell
Stop-Process -Name "node" -Force
```

---

## 🆘 Something Not Working?

### "Cannot find module"
```powershell
npm install
```

### "Port 3000 in use"
```powershell
Stop-Process -Name "node" -Force
node server.js
```

### Chrome not opening
Make sure Chrome is installed at:
```
C:\Program Files\Google\Chrome\Application\chrome.exe
```

---

## 📚 More Details

For full documentation, see **[README.md](README.md)**

---

**Happy Booking! 🎉**
