# Watch With Me ⏱️

A beautiful Chrome extension that tracks how much time you spend on each website. Features a modern, glassmorphism UI with real-time updates, progress bars, and active site indicators.

## ✨ Features

- **Real-time Tracking**: Automatically tracks time spent on websites when Chrome is focused
- **Beautiful UI**: Modern glassmorphism design with purple gradient theme
- **Visual Progress Bars**: See at a glance how much time you spend on each site
- **Active Site Indicator**: Green indicator shows which site you're currently viewing
- **Percentage Display**: View percentage of total time for each domain
- **Auto-refresh**: Updates every 5 seconds for real-time data
- **Daily Reset**: Reset today's tracking data with one click
- **Idle Detection**: Only counts active time, not when you're away

## 🚀 Installation

### For Users

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **"Load unpacked"**
5. Select the `Watch_With_Me` folder
6. The extension icon will appear in your toolbar

### For Developers

```bash
git clone https://github.com/yourusername/watch-with-me.git
cd watch-with-me/Watch_With_Me
```

Then follow the installation steps above.

## 📁 Project Structure

```
Watch_With_Me/
├── manifest.json      # Extension manifest (Manifest V3)
├── background.js      # Service worker for time tracking
├── popup.html         # Main popup UI
├── popup.js           # Popup logic and data handling
├── styles.css         # Beautiful glassmorphism styling
├── icons/             # Extension icons
└── README.md          # This file
```

## 🎨 Features in Detail

### Real-time Tracking
- Tracks time every 30 seconds when Chrome window is focused
- Automatically pauses when window loses focus
- Detects idle state and stops tracking

### Beautiful UI
- Purple gradient background
- Glassmorphism effects throughout
- Smooth animations and transitions
- Responsive design

### Progress Visualization
- Visual progress bars showing percentage of time
- Color-coded time displays
- Active site highlighting

## 🔧 Technical Details

- **Manifest Version**: 3
- **Permissions**: tabs, windows, storage, idle
- **Tracking Interval**: 30 seconds
- **Storage**: Uses Chrome's local storage API

## 🛠️ Development

The extension uses:
- **Manifest V3** for Chrome extensions
- **Service Worker** for background tracking
- **Chrome Storage API** for data persistence
- **Modern CSS** with glassmorphism and animations

## 📝 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ for better time awareness

